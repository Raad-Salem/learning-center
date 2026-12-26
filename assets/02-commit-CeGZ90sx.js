var e=`---\r
title: احفظ عملك\r
summary: خطوتان لكل حفظ، git add ثم git commit. ولماذا هما خطوتان، وكيف تكتب رسالة مفيدة.\r
minutes: 12\r
---\r
الحفظ في Git خطوتان، وتشبه تجهيز طرد للبريد:\r
\r
1. **\`git add\`**: تختار ما يدخل الصندوق.\r
2. **\`git commit\`**: تغلق الصندوق وتكتب عليه ما بداخله.\r
\r
\`\`\`bash\r
git add index.html\r
git commit -m "أضف الصفحة الرئيسية"\r
\`\`\`\r
\r
الصندوق اسمه **staging area**. وفائدته أنك قد تعدّل خمسة ملفات، وتريد أن تحفظ اثنين منها فقط الآن.\r
\r
لإضافة كل ما تغيّر: \`git add .\` والنقطة تعني «هذا المجلد وكل ما فيه».\r
\r
## شاهد التاريخ\r
\r
\`\`\`bash\r
git log\r
git log --oneline\r
\`\`\`\r
\r
الأول يعرض التفاصيل، والثاني سطرًا لكل حفظ. الرقم الغريب مثل \`a1b2c3d\` هو اسم الحفظ، وتستخدمه عندما تريد الرجوع إليه.\r
\r
جرّب الدورة كاملة: \`cd site\`، ثم \`git status\`، ثم \`git add .\`، ثم \`git commit -m "أول حفظ"\`، ثم \`git log\`:\r
\r
\`\`\`shell live\r
mkdir site\r
echo "<h1>متجري</h1>" > site/index.html\r
git init site\r
\`\`\`\r
\r
:::order\r
رتّب دورة العمل التي ستكررها كل يوم:\r
\`\`\`text\r
عدّل الملفات وجرّبها\r
git status لترى ما الذي تغيّر\r
git add للملفات التي تريد حفظها\r
git commit مع رسالة تصف التغيير\r
\`\`\`\r
> \`git status\` في الوسط يمنع المفاجآت: ترى ما سيُحفظ قبل أن تحفظه.\r
:::\r
\r
## رسالة تفيدك بعد شهر\r
\r
| رسالة ضعيفة | رسالة مفيدة |\r
|---|---|\r
| تعديلات | أصلح زر الدفع على الهاتف |\r
| شغل اليوم | أضف صفحة تواصل معنا |\r
| final | غيّر ألوان الموقع إلى الأزرق |\r
\r
واحفظ **فكرة واحدة في كل مرة**. إن احتجت كلمة «و» في الرسالة، فربما هما حفظان.\r
\r
:::exercise shell حفظان، لا حفظ واحد\r
في مستودع \`shop\` ملفان جديدان. احفظ كل واحد وحده:\r
\r
1. احفظ \`index.html\` برسالة \`أضف الصفحة الرئيسية\`\r
2. ثم احفظ \`contact.html\` برسالة \`أضف صفحة التواصل\`\r
\`\`\`bash setup\r
mkdir shop\r
cd shop\r
git init\r
echo "<h1>المتجر</h1>" > index.html\r
echo "<h1>تواصل معنا</h1>" > contact.html\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd shop\r
git add index.html\r
git commit -m "أضف الصفحة الرئيسية"\r
git add contact.html\r
git commit -m "أضف صفحة التواصل"\r
\`\`\`\r
\`\`\`js check\r
test('الحفظ الأول فيه \`index.html\` وحده', () => equal(repo('shop').filesOf('أضف الصفحة الرئيسية'), ['index.html']))\r
test('الحفظ الثاني فيه \`contact.html\` وحده', () => equal(repo('shop').filesOf('أضف صفحة التواصل'), ['contact.html']))\r
test('في التاريخ حفظان فقط', () => equal(repo('shop').log.length, 2))\r
test('لم يبقَ شيء بلا حفظ', () => repo('shop').clean)\r
\`\`\`\r
\`\`\`hint\r
لا تستخدم \`git add .\` هنا، لأنه يضيف الملفين معًا. اكتب اسم الملف.\r
\`\`\`\r
\`\`\`hint\r
أخطأت في الرسالة؟ \`git commit --amend -m "الرسالة الصحيحة"\` يصحح آخر حفظ. أو اضغط «ابدأ من جديد».\r
\`\`\`\r
:::\r
\r
:::quiz\r
كتبت \`git commit -m "..."\` فقال Git: \`no changes added to commit\`. ما السبب؟\r
- [ ] الرسالة قصيرة\r
- [x] لم أختر الملفات بـ git add\r
- [ ] لا يوجد إنترنت\r
> الصندوق فارغ. اكتب \`git add\` أولًا ثم أعد الحفظ.\r
:::\r
`;export{e as default};