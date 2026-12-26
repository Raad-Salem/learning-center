var e=`---\r
title: اعمل مع فريق\r
summary: خذ عمل زملائك قبل أن ترفع، واطلب مراجعة قبل الدمج بـ Pull Request.\r
minutes: 13\r
---\r
## اسحب قبل أن ترفع\r
\r
زميلتك رفعت تعديلًا وأنت تعمل. عندما تكتب \`git push\` سيرفض GitHub:\r
\r
\`\`\`text\r
 ! [rejected]        main -> main (fetch first)\r
\`\`\`\r
\r
هذا حماية لا خطأ: لو قُبل رفعك، لاختفى عملها. الحل:\r
\r
\`\`\`bash\r
git pull\r
git push\r
\`\`\`\r
\r
\`git pull\` يجلب عملها ويدمجه مع عملك، ثم ترفع الاثنين.\r
\r
:::note على جهازك\r
في أول مرة قد يسألك Git كيف يدمج. اختر الطريقة المعتادة مرة واحدة: \`git config --global pull.rebase false\`.\r
:::\r
\r
:::exercise shell زميلتك سبقتك\r
في مستودع \`shop\` حفظت صفحة الأسعار ولم ترفعها بعد. وفي هذه الأثناء رفعت زميلتك صفحة التواصل.\r
\r
ارفع عملك دون أن يضيع عملها. ابدأ بـ \`git push\` لترى الرفض بنفسك.\r
\`\`\`bash setup\r
mkdir shop\r
cd shop\r
git init\r
echo "<h1>المتجر</h1>" > index.html\r
git add .\r
git commit -m "الصفحة الرئيسية"\r
git remote add origin https://github.com/you/shop.git\r
git push -u origin main\r
cd ..\r
git clone https://github.com/you/shop.git mate\r
cd mate\r
echo "<h1>تواصل</h1>" > contact.html\r
git add .\r
git commit -m "صفحة التواصل من زميلتك"\r
git push\r
cd ..\r
rm -rf mate\r
cd shop\r
echo "<h1>الأسعار</h1>" > prices.html\r
git add .\r
git commit -m "صفحة الأسعار"\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd shop\r
git push\r
git pull --no-rebase\r
git push\r
\`\`\`\r
\`\`\`js check\r
test('وصلتك صفحة زميلتك', () => has('shop/contact.html'))\r
test('صفحتك ما زالت موجودة', () => has('shop/prices.html'))\r
test('عملك وعملها معًا على GitHub', () => repo('shop').pushed('main') && repo('shop').log.includes('صفحة التواصل من زميلتك'))\r
test('لم تستخدم الرفع بالقوة', () => !history.some((line) => /push.*(-f\\b|--force)/.test(line)))\r
\`\`\`\r
\`\`\`hint\r
رُفض الرفع لأن على GitHub ما ليس عندك. اجلبه أولًا بـ \`git pull\`.\r
\`\`\`\r
:::\r
\r
:::warning لا ترفع بالقوة\r
\`git push --force\` يمحو ما على GitHub ويضع نسختك مكانه. ستجد من ينصحك به ليختفي الرفض، وقد يختفي معه عمل يوم كامل لغيرك.\r
:::\r
\r
## Pull Request\r
\r
في الفرق لا يرفع أحد إلى \`main\` مباشرة. الطريقة المعتادة:\r
\r
:::order\r
رتّب خطوات العمل في فريق:\r
\`\`\`text\r
اسحب آخر نسخة من main\r
أنشئ فرعًا جديدًا لمهمتك\r
اعمل واحفظ على الفرع\r
ارفع الفرع إلى GitHub\r
افتح Pull Request واشرح ما غيّرته\r
عدّل حسب ملاحظات المراجعة\r
ادمج الفرع في main\r
\`\`\`\r
> الـ Pull Request صفحة على GitHub تقول: هذا عملي، راجعوه قبل أن يدخل المشروع. فيها الفرق سطرًا سطرًا، ومكان للنقاش.\r
:::\r
\r
هكذا تشارك أيضًا في المشاريع المفتوحة التي لا تملكها: تأخذ نسخة منها إلى حسابك بزر **Fork**، وتعمل على فرع، ثم تفتح Pull Request لأصحابها. وهذا الموقع نفسه [مشروع مفتوح](https://github.com/Raad-Salem/learning-center)، وتستطيع أن تبدأ بتصحيح خطأ إملائي فيه.\r
\r
:::exercise shell جهّز فرعًا للمراجعة\r
زميلك يطلب تغيير العنوان. اعمل كما يعمل الفريق:\r
\r
1. من مستودع \`shop\`، أنشئ فرعًا اسمه \`new-title\`.\r
2. اجعل محتوى \`title.txt\` هو \`متجر الحارة\`، واحفظه.\r
3. ارفع **الفرع الجديد** إلى \`origin\`، ولا تلمس \`main\`.\r
\`\`\`bash setup\r
mkdir shop\r
cd shop\r
git init\r
echo "متجري" > title.txt\r
git add .\r
git commit -m "الاسم الأول"\r
git remote add origin https://github.com/you/shop.git\r
git push -u origin main\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd shop\r
git switch -c new-title\r
echo "متجر الحارة" > title.txt\r
git commit -am "غيّر اسم المتجر"\r
git push -u origin new-title\r
\`\`\`\r
\`\`\`js check\r
test('العمل على الفرع \`new-title\`', () => repo('shop').branches.includes('new-title'))\r
test('العنوان الجديد محفوظ', () => equal((repo('shop').committed('title.txt') ?? '').trim(), 'متجر الحارة'))\r
test('الفرع مرفوع إلى GitHub', () => repo('shop').pushed('new-title'))\r
test('الفرع \`main\` كما كان', () => equal(repo('shop').logOf('main').length, 1))\r
\`\`\`\r
\`\`\`hint\r
الرفع الأول لأي فرع جديد يحتاج اسمه: \`git push -u origin new-title\`.\r
\`\`\`\r
:::\r
\r
:::quiz\r
رُفض الرفع برسالة \`fetch first\`. ماذا تفعل؟\r
- [ ] \`git push --force\`\r
- [x] \`git pull\` ثم \`git push\`\r
- [ ] أحذف المستودع وأبدأ من جديد\r
> اجلب عمل غيرك أولًا، وحل التعارض إن وُجد، ثم ارفع.\r
:::\r
\r
هذه أوامر Git التي يستخدمها معظم المبرمجين كل يوم. الباقي تبحث عنه عند الحاجة.\r
`;export{e as default};