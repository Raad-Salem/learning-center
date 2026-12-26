var e=`---\r
title: ارفع مشروعك إلى GitHub\r
summary: اربط مستودعك بموقع GitHub، وارفع عملك، وخذ نسخة من مشروع غيرك.\r
minutes: 12\r
---\r
مستودعك حتى الآن على جهازك وحده. إن تعطل الجهاز ضاع. **GitHub** يحفظ نسخة منه على الإنترنت، وتستطيع أن تشاركها.\r
\r
## أول رفع\r
\r
1. أنشئ حسابًا في [github.com](https://github.com)، ثم مستودعًا جديدًا من زر New. اتركه فارغًا.\r
2. سيعطيك رابطًا مثل \`https://github.com/laila/shop.git\`.\r
3. من مجلد مشروعك:\r
\r
\`\`\`bash\r
git remote add origin https://github.com/laila/shop.git\r
git push -u origin main\r
\`\`\`\r
\r
- \`remote\` نسخة بعيدة من المستودع. و\`origin\` الاسم المعتاد لها.\r
- \`push\` ارفع. و\`-u\` تعني: تذكّر هذا المكان. بعدها تكفي \`git push\`.\r
\r
## الكلمات الأربع\r
\r
| الأمر | الاتجاه |\r
|---|---|\r
| \`git clone رابط\` | خذ نسخة كاملة من مشروع، أول مرة فقط |\r
| \`git push\` | من جهازك إلى GitHub |\r
| \`git pull\` | من GitHub إلى جهازك |\r
| \`git fetch\` | انظر ما الجديد هناك، دون أن تغيّر ملفاتك |\r
\r
:::warning عام يعني عام\r
المستودع الذي تختار له Public يراه كل الناس، ومعه تاريخه كله. قبل أول رفع، راجع درس [ما لا يُحفظ أبدًا](#/t/git/ignore).\r
:::\r
\r
:::exercise shell أول رفع لك\r
مستودع \`shop\` جاهز ومحفوظ. و«GitHub» هنا وهمي، فلا تحتاج حسابًا.\r
\r
1. اربطه بالرابط \`https://github.com/you/shop.git\` باسم \`origin\`.\r
2. ارفع الفرع \`main\`.\r
3. أضف ملفًا اسمه \`README.md\` بأي محتوى، واحفظه، ثم ارفعه أيضًا.\r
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
git remote add origin https://github.com/you/shop.git\r
git push -u origin main\r
echo "# متجري" > README.md\r
git add .\r
git commit -m "عرّف بالمشروع"\r
git push\r
\`\`\`\r
\`\`\`js check\r
test('ربطت المستودع باسم \`origin\`', () => equal(repo('shop').remotes.origin, 'https://github.com/you/shop.git'))\r
test('حفظت \`README.md\`', () => repo('shop').tracked.includes('README.md'))\r
test('كل ما حفظته موجود على GitHub', () => repo('shop').pushed('main'))\r
test('رفعت مرتين', () => history.filter((line) => line.includes('git push')).length >= 2)\r
\`\`\`\r
\`\`\`hint\r
الأمر الأول: \`git remote add origin https://github.com/you/shop.git\`.\r
\`\`\`\r
\`\`\`hint\r
الحفظ لا يرفع. بعد \`git commit\` تحتاج \`git push\`.\r
\`\`\`\r
:::\r
\r
:::note ملف README\r
يظهر في الصفحة الأولى لمستودعك. اكتب فيه: ما المشروع، وكيف يُشغَّل، وصورة له. هذا أول ما يقرأه من يفكر في توظيفك.\r
:::\r
\r
:::quiz\r
حفظت بـ \`git commit\`، ثم فتحت GitHub فلم تجد التغيير. لماذا؟\r
- [ ] GitHub يحتاج يومًا ليتحدث\r
- [x] الحفظ على جهازك فقط، ولم أكتب git push\r
- [ ] الرسالة مكررة\r
> \`commit\` محلي، و\`push\` هو الذي يرفع. لذلك تستطيع أن تعمل وتحفظ بلا إنترنت، ثم ترفع كل شيء مرة واحدة.\r
:::\r
`;export{e as default};