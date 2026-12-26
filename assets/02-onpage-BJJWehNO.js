var e=`---
title: العنوان والوصف والمحتوى
summary: ما يراه الباحث قبل أن يضغط، وما يجده بعد أن يضغط.
minutes: 14
---
\`\`\`html
<title>راوتر AX3000 للبيت | متجر الشبكات</title>
<meta name="description" content="راوتر Wi-Fi 6 يغطي 150 مترًا، مع ضمان سنتين.">
\`\`\`

- عنوان **مختلف** لكل صفحة، والأهم في أوله.
- الوصف لا يرفع ترتيبك مباشرة، لكنه يقنع الباحث بالضغط.
- \`<h1>\` واحد يؤكد موضوع الصفحة.

جرّب كيف ستظهر:

:::sim serp
:::

## المحتوى أولًا

اسأل: ماذا يريد من كتب هذه الكلمات؟

| البحث | يريد |
|---|---|
| "كيف أغير كلمة سر الراوتر" | خطوات |
| "أفضل راوتر للبيت" | مقارنة |
| "سعر راوتر AX3000" | صفحة منتج |

أجب عن السؤال في أول الصفحة، ثم فصّل. تكرار الكلمة عشرين مرة لا يفيد، ويضر.

## روابط وصور

- نص الرابط يصف وجهته: "أسعار الاشتراكات" لا "اضغط هنا".
- اسم الصورة ووصفها: \`white-router.webp\` مع \`alt\` واضح.
- عنوان الصفحة قصير ومفهوم: \`/routers/ax3000\` لا \`/p?id=8841\`.

:::exercise html صفحة منتج جاهزة للبحث
أصلح الصفحة:

1. \`title\` بين 25 و60 حرفًا، وفيه \`AX3000\`.
2. \`description\` بين 70 و155 حرفًا.
3. \`<h1>\` واحد فيه اسم المنتج.
4. \`alt\` يصف الصورة.
5. نص الرابط يصف وجهته.
\`\`\`html starter
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>الرئيسية</title>
</head>
<body>
  <h1>أهلًا بكم</h1>
  <h1>راوتر AX3000</h1>
  <img src="https://placehold.co/300x200/webp" width="300" height="200">
  <p>لمعرفة شروط الضمان <a href="/warranty">اضغط هنا</a></p>
</body>
</html>
\`\`\`
\`\`\`html solution
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>راوتر AX3000 للبيت بتقنية Wi-Fi 6 | متجر الشبكات</title>
  <meta name="description" content="راوتر AX3000 يغطي حتى 150 مترًا مربعًا بسرعة 3000 ميجابت، مع ضمان سنتين وتوصيل مجاني داخل عمّان.">
</head>
<body>
  <h1>راوتر AX3000</h1>
  <img src="https://placehold.co/300x200/webp" alt="راوتر AX3000 أبيض بأربعة هوائيات" width="300" height="200">
  <p>اقرأ <a href="/warranty">شروط الضمان</a></p>
</body>
</html>
\`\`\`
\`\`\`js check
test('طول العنوان ومحتواه', () => (document.title.length >= 25 && document.title.length <= 60 && document.title.includes('AX3000')) || 'الطول الآن ' + document.title.length)
test('طول الوصف', () => { const n = $('meta[name=description]')?.content.length ?? 0; return (n >= 70 && n <= 155) || 'الطول الآن ' + n })
test('\`<h1>\` واحد باسم المنتج', () => $$('h1').length === 1 && text('h1').includes('AX3000'))
test('وصف الصورة', () => ($('img').getAttribute('alt') ?? '').trim().length >= 8)
test('نص الرابط', () => !text('a').includes('هنا') && text('a').length >= 5)
\`\`\`
:::
`;export{e as default};