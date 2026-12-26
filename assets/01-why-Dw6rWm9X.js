var e=`---\r
title: لماذا Git؟\r
summary: سجل يحفظ كل نسخة من مشروعك، فترجع إلى أي واحدة. وأول مستودع لك.\r
minutes: 10\r
---\r
هل عندك مجلد فيه ملفات كهذه؟\r
\r
\`\`\`text\r
site-final.html\r
site-final-2.html\r
site-final-2-really-final.html\r
\`\`\`\r
\r
**Git** يحل هذه المشكلة. يبقى عندك ملف واحد، وGit يحفظ **تاريخه**: كل نسخة، ومتى حُفظت، ولماذا. وتستطيع أن ترجع إلى أي نقطة.\r
\r
- **المستودع (repository)**: مجلد مشروع يراقبه Git.\r
- **الحفظ (commit)**: صورة كاملة للمشروع في لحظة معينة، ومعها رسالة تصفها.\r
\r
:::note Git ليس GitHub\r
**Git** برنامج يعمل على جهازك، ولا يحتاج إنترنت. و**GitHub** موقع ترفع إليه مستودعك ليراه غيرك وليبقى منه نسخة بعيدة. نصل إليه في درس لاحق.\r
:::\r
\r
## ابدأ مستودعًا\r
\r
الأمر \`git init\` يحوّل المجلد الحالي إلى مستودع. و\`git status\` يخبرك بما يراه Git الآن. وهو الأمر الذي ستكتبه أكثر من غيره.\r
\r
جرّب على هذا الجهاز الوهمي: \`cd site\`، ثم \`git init\`، ثم \`git status\`:\r
\r
\`\`\`shell live\r
mkdir site\r
echo "<h1>متجري</h1>" > site/index.html\r
\`\`\`\r
\r
لاحظ اسم الفرع \`(main)\` الذي ظهر بجانب المكان. وجوده يعني أنك داخل مستودع.\r
\r
\`git status\` يقول إن \`index.html\` هو **untracked**، أي أن Git يراه لكنه لا يحفظ تاريخه بعد.\r
\r
:::warning ابدأ من المجلد الصحيح\r
\`git init\` في سطح المكتب أو في مجلدك الشخصي يجعل Git يراقب كل ملفاتك. ادخل أولًا إلى مجلد المشروع، وتأكد بـ \`pwd\`.\r
:::\r
\r
:::quiz\r
ماذا يفعل \`git init\`؟\r
- [ ] يرفع المشروع إلى GitHub\r
- [x] يجعل المجلد الحالي مستودعًا يراقبه Git\r
- [ ] يحفظ نسخة من كل الملفات\r
> ينشئ مجلدًا مخفيًا اسمه \`.git\` فيه التاريخ. لم يُحفظ شيء بعد، ولم يُرفع شيء.\r
:::\r
\r
:::exercise shell أول مستودع\r
عندك مجلد اسمه \`blog\`. اجعله مستودعًا، ثم اعرض حالته بـ \`git status\`. انتبه: المستودع داخل \`blog\`، لا في المجلد الذي بدأت منه.\r
\`\`\`bash setup\r
mkdir blog\r
echo "<h1>مدونتي</h1>" > blog/index.html\r
\`\`\`\r
\`\`\`bash solution\r
cd blog\r
git init\r
git status\r
\`\`\`\r
\`\`\`js check\r
test('المجلد \`blog\` صار مستودعًا', () => isDir('blog/.git'))\r
test('لم تنشئ مستودعًا خارجه', () => !isDir('.git'))\r
test('عرضت الحالة بـ \`git status\`', () => used('git status'))\r
\`\`\`\r
\`\`\`hint\r
ادخل أولًا بـ \`cd blog\`.\r
\`\`\`\r
:::\r
\r
## على جهازك، مرة واحدة\r
\r
بعد تثبيت Git، عرّفه باسمك وبريدك. يظهران مع كل حفظ، ويراهما كل من يرى المستودع:\r
\r
\`\`\`bash\r
git config --global user.name "Laila"\r
git config --global user.email "laila@example.com"\r
\`\`\`\r
`;export{e as default};