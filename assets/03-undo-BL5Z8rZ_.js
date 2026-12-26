var e=`---\r
title: شاهد الفرق وتراجع\r
summary: ماذا تغيّر منذ آخر حفظ، وكيف تتراجع عن تعديل أو عن حفظ كامل بأمان.\r
minutes: 12\r
---\r
## ماذا تغيّر؟\r
\r
\`git diff\` يعرض الأسطر التي تغيّرت منذ آخر حفظ. السطر الذي يبدأ بـ \`-\` حُذف، والذي يبدأ بـ \`+\` أُضيف:\r
\r
\`\`\`text\r
-<h1>متجري</h1>\r
+<h1>متجر الحارة</h1>\r
\`\`\`\r
\r
و\`git diff --staged\` يعرض ما وضعته في الصندوق بـ \`git add\` ولم تحفظه بعد.\r
\r
جرّب: \`cd site\`، ثم \`git diff\`:\r
\r
\`\`\`shell live\r
mkdir site\r
cd site\r
git init\r
echo "<h1>متجري</h1>" > index.html\r
git add .\r
git commit -m "أول صفحة"\r
echo "<h1>متجر الحارة</h1>" > index.html\r
cd ..\r
\`\`\`\r
\r
## ثلاث حالات للتراجع\r
\r
| ماذا حدث | الأمر | النتيجة |\r
|---|---|---|\r
| عدّلت ملفًا وتريد نسخته المحفوظة | \`git restore index.html\` | يضيع التعديل، ويرجع الملف كما كان |\r
| أضفت ملفًا إلى الصندوق بالخطأ | \`git restore --staged index.html\` | يخرج من الصندوق، والتعديل باقٍ |\r
| حفظت شيئًا وتريد إلغاء أثره | \`git revert HEAD\` | حفظ جديد يعكس الحفظ الأخير |\r
\r
\`HEAD\` تعني «الحفظ الذي أقف عليه الآن». و\`HEAD~1\` الذي قبله.\r
\r
:::warning git restore يمحو تعديلك\r
التعديل الذي لم تحفظه لا نسخة منه في أي مكان. شاهده بـ \`git diff\` قبل أن تتراجع عنه.\r
:::\r
\r
:::note لماذا revert وليس الحذف؟\r
\`git revert\` يضيف حفظًا جديدًا يلغي القديم، فيبقى التاريخ صادقًا، ولا يتعطل عمل من أخذوا نسختك. أما \`git reset --hard\` فيمحو من التاريخ، ويمحو معه تعديلاتك غير المحفوظة. ابتعد عنه حتى تعتاد على Git.\r
:::\r
\r
:::quiz\r
عدّلت ملفًا، ثم اكتشفت أن كل التعديل خطأ. لم تكتب \`git add\` بعد. ماذا تكتب؟\r
- [x] \`git restore index.html\`\r
- [ ] \`git revert HEAD\`\r
- [ ] \`git restore --staged index.html\`\r
> لم تحفظ شيئًا، فلا يوجد حفظ لتعكسه. و\`--staged\` يخرج الملف من الصندوق فقط، والملف ليس فيه أصلًا.\r
:::\r
\r
:::exercise shell أنقذ الموقع\r
في مستودع \`cafe\` مشكلتان:\r
\r
1. الملف \`menu.html\` فيه تعديل خاطئ **لم يُحفظ**. أرجعه إلى آخر نسخة محفوظة.\r
2. آخر حفظ رسالته \`احذف الأسعار\`، وكان خطأ. ألغِ أثره بحفظ جديد، ولا تمحه من التاريخ.\r
\r
ابدأ بـ \`git status\` و\`git log --oneline\` لتفهم الوضع.\r
\`\`\`bash setup\r
mkdir cafe\r
cd cafe\r
git init\r
echo "<h1>القائمة</h1>" > menu.html\r
echo "قهوة 2" > prices.txt\r
git add .\r
git commit -m "أضف القائمة والأسعار"\r
rm prices.txt\r
git add .\r
git commit -m "احذف الأسعار"\r
echo "كلام بلا معنى" > menu.html\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd cafe\r
git restore menu.html\r
git revert HEAD --no-edit\r
\`\`\`\r
\`\`\`js check\r
test('رجع \`menu.html\` كما كان', () => equal((read('cafe/menu.html') ?? '').trim(), '<h1>القائمة</h1>'))\r
test('رجع ملف الأسعار \`prices.txt\`', () => equal((read('cafe/prices.txt') ?? '').trim(), 'قهوة 2'))\r
test('الحفظ الخاطئ ما زال في التاريخ', () => repo('cafe').log.includes('احذف الأسعار'))\r
test('ألغيته بحفظ جديد', () => repo('cafe').log.length >= 3)\r
test('كل شيء محفوظ', () => repo('cafe').clean)\r
\`\`\`\r
\`\`\`hint\r
ابدأ بالتعديل غير المحفوظ: \`git restore menu.html\`. لن يقبل Git أن يعكس حفظًا وعندك تعديل معلّق.\r
\`\`\`\r
\`\`\`hint\r
الحفظ الخاطئ هو الأخير، أي \`HEAD\`: ‏\`git revert HEAD\`. على جهازك سيفتح محررًا للرسالة، و\`--no-edit\` يتجاوزه.\r
\`\`\`\r
:::\r
`;export{e as default};