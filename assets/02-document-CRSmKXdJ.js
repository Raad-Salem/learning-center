var e=`---
title: هيكل الصفحة الكاملة
summary: الأسطر التي يبدأ بها كل ملف HTML، ولماذا كل واحد منها موجود.
minutes: 12
---
كل صفحة لها نفس الهيكل. احفظ شكله، لكن الأهم أن تعرف وظيفة كل سطر.

\`\`\`html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>متجر الشبكات</title>
  </head>
  <body>
    <h1>أهلًا</h1>
  </body>
</html>
\`\`\`

| السطر | وظيفته |
|---|---|
| \`<!doctype html>\` | يطلب من المتصفح القواعد الحديثة. بدونه يدخل وضع قديم اسمه quirks mode وتختلف المقاسات |
| \`lang="ar"\` | يحدد لغة الصفحة لقارئات الشاشة والترجمة ومحركات البحث |
| \`dir="rtl"\` | يجعل اتجاه الصفحة من اليمين لليسار |
| \`charset="utf-8"\` | يقرأ الحروف العربية بشكل صحيح بدل رموز غريبة |
| \`viewport\` | يجعل عرض الصفحة بعرض شاشة الهاتف بدل تصغير نسخة سطح المكتب |
| \`<title>\` | النص في تبويب المتصفح ونتائج البحث |

## الفرق بين head وbody

\`<head>\` معلومات **عن** الصفحة، لا تظهر داخلها. \`<body>\` هو ما يراه الزائر.

:::quiz
فتحت موقعك على الهاتف فظهر صغيرًا جدًا كأنه نسخة سطح المكتب. ما السطر الناقص غالبًا؟
- [ ] \`<!doctype html>\`
- [ ] \`<meta charset="utf-8">\`
- [x] \`<meta name="viewport" content="width=device-width, initial-scale=1">\`
- [ ] \`<title>\`
> بدون \`viewport\` يفترض الهاتف أن الصفحة بعرض 980 بكسل تقريبًا ثم يصغّرها لتناسب الشاشة.
:::

:::order
رتّب أجزاء الصفحة من الأعلى للأسفل.
\`\`\`html
<!doctype html>
<html lang="ar" dir="rtl">
<head><title>صفحتي</title></head>
<body>
<h1>أهلًا</h1>
</body>
</html>
\`\`\`
> الـ doctype أولًا دائمًا، ثم \`<html>\` الذي يحتوي \`<head>\` ثم \`<body>\`.
:::

:::exercise html صفحة عربية كاملة
اكتب صفحة كاملة:

- لغتها العربية واتجاهها من اليمين لليسار.
- فيها \`charset\` و\`viewport\`.
- عنوان التبويب "دفتر ملاحظاتي".
- في الـ \`<body>\` عنوان \`<h1>\`.
\`\`\`html starter
<!doctype html>
<html>
  <head>
  </head>
  <body>
  </body>
</html>
\`\`\`
\`\`\`html solution
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>دفتر ملاحظاتي</title>
  </head>
  <body>
    <h1>ملاحظات اليوم</h1>
  </body>
</html>
\`\`\`
\`\`\`js check
test('اللغة عربية \`lang="ar"\`', () => document.documentElement.lang.startsWith('ar'))
test('الاتجاه \`dir="rtl"\`', () => document.documentElement.dir === 'rtl')
test('ترميز \`utf-8\`', () => $('meta[charset]')?.getAttribute('charset').toLowerCase() === 'utf-8')
test('\`viewport\` بعرض الجهاز', () => $('meta[name=viewport]')?.content.includes('width=device-width') ?? false)
test('عنوان التبويب صحيح', () => equal(document.title, 'دفتر ملاحظاتي'))
test('يوجد \`<h1>\` داخل الصفحة', () => !!$('body h1'))
\`\`\`
\`\`\`hint
\`lang\` و\`dir\` خاصيتان على وسم \`<html>\` نفسه.
\`\`\`
\`\`\`hint
وسما \`<meta>\` و\`<title>\` مكانهما داخل \`<head>\`.
\`\`\`
:::

:::project
افتح \`index.html\` في أي مشروع Vite. ستجد نفس الهيكل، والـ \`<body>\` فيه تقريبًا فارغ: \`<div id="root">\` فقط، لأن React يرسم الصفحة داخله. اللغة والاتجاه والعنوان ما زالت مسؤوليتك أنت.
:::
`;export{e as default};