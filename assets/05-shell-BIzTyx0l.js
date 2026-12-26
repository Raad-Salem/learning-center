var e=`---\r
title: Terminal وGit\r
summary: مهام يومية حقيقية على جهاز وهمي.\r
minutes: 40\r
---\r
## أول خطوة\r
\r
:::exercise shell رتّب الصور\r
في مجلدك صور وملف نصي مختلطة. أنشئ مجلدًا اسمه \`photos\`، وانقل إليه كل الصور التي تنتهي بـ \`.jpg\`، واترك الباقي مكانه.\r
\`\`\`bash setup\r
touch sea.jpg cat.jpg home.jpg\r
echo "مواعيد" > todo.txt\r
\`\`\`\r
\`\`\`bash solution\r
mkdir photos\r
mv *.jpg photos\r
\`\`\`\r
\`\`\`js check\r
test('الصور الثلاث داخل \`photos\`', () => equal(names('photos'), ['cat.jpg', 'home.jpg', 'sea.jpg']))\r
test('لم تبقَ صورة خارجه', () => !names('.').some((name) => name.endsWith('.jpg')))\r
test('الملف \`todo.txt\` مكانه', () => has('todo.txt'))\r
\`\`\`\r
\`\`\`hint\r
\`*.jpg\` تعني كل ملف ينتهي بـ \`.jpg\`. جرّب \`ls *.jpg\` أولًا.\r
\`\`\`\r
:::\r
\r
:::exercise shell ابحث في السجل\r
في الملف \`server.log\` مئات الأسطر عادة، وهنا ستة. احفظ الأسطر التي فيها كلمة \`ERROR\` فقط في ملف جديد اسمه \`errors.txt\`.\r
\`\`\`bash setup\r
echo "09:00 OK start" > server.log\r
echo "09:05 ERROR database is down" >> server.log\r
echo "09:06 OK retry" >> server.log\r
echo "09:07 ERROR timeout" >> server.log\r
echo "09:10 OK connected" >> server.log\r
echo "09:30 OK stop" >> server.log\r
\`\`\`\r
\`\`\`bash solution\r
grep ERROR server.log > errors.txt\r
\`\`\`\r
\`\`\`js check\r
test('في \`errors.txt\` سطرا الخطأ فقط', () => equal(read('errors.txt'), '09:05 ERROR database is down\\n09:07 ERROR timeout\\n'))\r
test('السجل الأصلي كما هو', () => (read('server.log') ?? '').split('\\n').length === 7)\r
\`\`\`\r
\`\`\`hint\r
\`grep كلمة ملف\` يعرض الأسطر التي فيها الكلمة. والعلامة \`>\` توجّه النتيجة إلى ملف.\r
\`\`\`\r
:::\r
\r
## تمرّن\r
\r
:::exercise shell مشروع من الصفر إلى GitHub\r
من البداية إلى النهاية:\r
\r
1. أنشئ مجلدًا اسمه \`portfolio\`، واجعله مستودع Git.\r
2. أنشئ فيه \`index.html\` و\`README.md\` بأي محتوى.\r
3. احفظ الملفين.\r
4. اربطه بالرابط \`https://github.com/you/portfolio.git\`، وارفع \`main\`.\r
\`\`\`bash solution\r
mkdir portfolio\r
cd portfolio\r
git init\r
echo "<h1>أعمالي</h1>" > index.html\r
echo "# أعمالي" > README.md\r
git add .\r
git commit -m "أول نسخة من موقعي"\r
git remote add origin https://github.com/you/portfolio.git\r
git push -u origin main\r
\`\`\`\r
\`\`\`js check\r
test('المجلد \`portfolio\` مستودع', () => isDir('portfolio/.git'))\r
test('الملفان محفوظان', () => ['README.md', 'index.html'].every((name) => repo('portfolio').tracked.includes(name)))\r
test('لا شيء ينتظر الحفظ', () => repo('portfolio').clean)\r
test('مربوط بالرابط الصحيح', () => equal(repo('portfolio').remotes.origin, 'https://github.com/you/portfolio.git'))\r
test('العمل مرفوع', () => repo('portfolio').pushed('main'))\r
\`\`\`\r
:::\r
\r
:::exercise shell حفظت على الفرع الخطأ\r
كتبت ميزة \`search.html\` ونسيت أن تنشئ فرعًا، وهي ما زالت **غير محفوظة** على \`main\`. انقلها إلى فرع اسمه \`search\` واحفظها هناك، دون أن يتغير \`main\`.\r
\`\`\`bash setup\r
mkdir shop\r
cd shop\r
git init\r
echo "<h1>المتجر</h1>" > index.html\r
git add .\r
git commit -m "الصفحة الرئيسية"\r
echo "<input type=search>" > search.html\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd shop\r
git switch -c search\r
git add .\r
git commit -m "أضف البحث"\r
\`\`\`\r
\`\`\`js check\r
test('الميزة محفوظة على الفرع \`search\`', () => repo('shop').logOf('search').length === 2)\r
test('أنت على \`search\` وفيه الملف', () => repo('shop').branch === 'search' && repo('shop').tracked.includes('search.html'))\r
test('الفرع \`main\` فيه حفظ واحد كما كان', () => equal(repo('shop').logOf('main').length, 1))\r
\`\`\`\r
\`\`\`hint\r
التعديلات غير المحفوظة تنتقل معك عندما تنشئ فرعًا جديدًا.\r
\`\`\`\r
:::\r
\r
## أصعب قليلًا\r
\r
:::exercise shell مهمة عاجلة في منتصف العمل\r
أنت على فرع \`redesign\` وعندك تعديل **غير مكتمل** في \`index.html\`. اتصل المدير: في \`main\` خطأ في \`phone.txt\`، ويجب أن يصير الرقم \`555-0199\` الآن.\r
\r
1. ضع تعديلك جانبًا دون أن تحفظه كـ commit.\r
2. أصلح \`phone.txt\` على \`main\` واحفظه.\r
3. ارجع إلى \`redesign\` واسترجع تعديلك.\r
\`\`\`bash setup\r
mkdir site\r
cd site\r
git init\r
echo "<h1>قديم</h1>" > index.html\r
echo "555-0100" > phone.txt\r
git add .\r
git commit -m "الموقع"\r
git switch -c redesign\r
echo "<h1>نصف التصميم الجديد</h1>" > index.html\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd site\r
git stash\r
git switch main\r
echo "555-0199" > phone.txt\r
git commit -am "صحح رقم الهاتف"\r
git switch redesign\r
git stash pop\r
\`\`\`\r
\`\`\`js check\r
test('الرقم مصحح ومحفوظ على \`main\`', () => repo('site').logOf('main').length === 2)\r
test('رجعت إلى \`redesign\`', () => equal(repo('site').branch, 'redesign'))\r
test('تعديلك رجع كما كان', () => (read('site/index.html') ?? '').includes('نصف التصميم الجديد'))\r
test('وما زال غير محفوظ، لأنه لم يكتمل', () => equal(repo('site').changed, ['index.html']))\r
test('الرقم الجديد هو 555-0199', () => history.some((line) => line.includes('555-0199')))\r
\`\`\`\r
\`\`\`hint\r
\`git stash\` يضع التعديلات جانبًا وينظف المجلد، و\`git stash pop\` يعيدها.\r
\`\`\`\r
:::\r
`;export{e as default};