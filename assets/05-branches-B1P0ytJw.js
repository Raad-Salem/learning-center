var e=`---\r
title: جرّب بلا خوف على فرع\r
summary: الفرع نسخة موازية تجرّب فيها فكرة، ثم تدمجها إن نجحت أو تحذفها إن فشلت.\r
minutes: 12\r
---\r
تريد أن تغيّر تصميم الموقع كله، وقد لا يعجبك. أنشئ **فرعًا (branch)**: خطًا موازيًا للعمل. الفرع الأساسي \`main\` يبقى سليمًا طوال الوقت.\r
\r
| الأمر | ماذا يفعل |\r
|---|---|\r
| \`git switch -c new-design\` | أنشئ فرعًا وانتقل إليه |\r
| \`git switch main\` | ارجع إلى الأساسي |\r
| \`git branch\` | اعرض الفروع. والنجمة بجانب الحالي |\r
| \`git merge new-design\` | ادمج الفرع في الذي تقف عليه |\r
| \`git branch -d new-design\` | احذف فرعًا انتهيت منه |\r
\r
جرّب بنفسك، وراقب ملفاتك وهي تتغير مع كل انتقال: \`cd site\`، ثم \`ls\`، ثم \`git switch dark-mode\`، ثم \`ls\`:\r
\r
\`\`\`shell live\r
mkdir site\r
cd site\r
git init\r
echo "<h1>متجري</h1>" > index.html\r
git add .\r
git commit -m "أول صفحة"\r
git switch -c dark-mode\r
echo "body { background: black }" > dark.css\r
git add .\r
git commit -m "أضف الوضع الليلي"\r
git switch main\r
cd ..\r
\`\`\`\r
\r
الملف \`dark.css\` يظهر ويختفي. لم يُحذف، بل هو محفوظ في فرعه.\r
\r
:::note ادمج وأنت في المكان الصحيح\r
الدمج يجلب التغييرات **إلى الفرع الذي تقف عليه**. لتضيف الوضع الليلي إلى الموقع: قف على \`main\` أولًا، ثم \`git merge dark-mode\`.\r
:::\r
\r
:::order\r
رتّب خطوات تجربة فكرة جديدة:\r
\`\`\`bash\r
git switch -c idea\r
git add .\r
git commit -m "جرّب الفكرة"\r
git switch main\r
git merge idea\r
git branch -d idea\r
\`\`\`\r
> أنشئ الفرع، واعمل فيه واحفظ، ثم ارجع إلى الأساسي وادمج، ثم احذف الفرع الذي انتهى دوره.\r
:::\r
\r
:::exercise shell صفحة جديدة على فرع\r
في مستودع \`shop\`:\r
\r
1. أنشئ فرعًا اسمه \`about\` وانتقل إليه.\r
2. أنشئ فيه الملف \`about.html\` بأي محتوى، واحفظه.\r
3. ارجع إلى \`main\` وادمج الفرع.\r
4. احذف الفرع \`about\`.\r
\`\`\`bash setup\r
mkdir shop\r
cd shop\r
git init\r
echo "<h1>المتجر</h1>" > index.html\r
git add .\r
git commit -m "الصفحة الرئيسية"\r
cd ..\r
\`\`\`\r
\`\`\`bash solution\r
cd shop\r
git switch -c about\r
echo "<h1>من نحن</h1>" > about.html\r
git add .\r
git commit -m "أضف صفحة من نحن"\r
git switch main\r
git merge about\r
git branch -d about\r
\`\`\`\r
\`\`\`js check\r
test('عملت على فرع اسمه \`about\`', () => history.some((line) => /git (switch -c|checkout -b|branch) about/.test(line)))\r
test('أنت الآن على \`main\`', () => equal(repo('shop').branch, 'main'))\r
test('الصفحة وصلت إلى \`main\`', () => repo('shop').tracked.includes('about.html'))\r
test('حذفت الفرع بعد الدمج', () => equal(repo('shop').branches, ['main']))\r
test('كل شيء محفوظ', () => repo('shop').clean)\r
\`\`\`\r
\`\`\`hint\r
بعد \`git switch -c about\` انظر إلى الاسم بين القوسين. يجب أن يصير \`(about)\`.\r
\`\`\`\r
\`\`\`hint\r
قبل الدمج: \`git switch main\`. الدمج يجلب إلى المكان الذي تقف فيه.\r
\`\`\`\r
:::\r
\r
:::quiz\r
أنت على \`main\` وكتبت \`git merge login\`. أي فرع يتغيّر؟\r
- [x] \`main\`\r
- [ ] \`login\`\r
- [ ] الاثنان\r
> الفرع الذي تقف عليه هو الذي يستقبل. و\`login\` يبقى كما هو.\r
:::\r
`;export{e as default};