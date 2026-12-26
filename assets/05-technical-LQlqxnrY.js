var e=`---
title: المشاكل التقنية
summary: التكرار والتحويلات واللغات، وقياس النتيجة.
minutes: 13
---
## المحتوى المكرر

\`/products\` و\`/products?sort=price\` و\`http://\` و\`www.\` قد تكون أربع نسخ من نفس الصفحة. اختر واحدة:

- \`canonical\` في كل النسخ يشير إلى الأصلية.
- تحويل 301 من \`http\` إلى \`https\`، ومن \`www\` أو إليها.

| الحالة | تعني |
|---|---|
| 301 أو 308 | انتقل للأبد، وينقل قيمة الصفحة القديمة |
| 302 أو 307 | انتقال مؤقت |
| 404 | غير موجودة |
| 410 | حُذفت ولن تعود |

عند تغيير رابط قديم، حوّله 301 إلى مقابله، لا إلى الصفحة الرئيسية.

## موقع بلغتين

كل لغة لها رابط، وكل صفحة تشير إلى كل النسخ، ومنها نفسها:

\`\`\`html
<link rel="alternate" hreflang="ar" href="https://example.com/ar/pricing">
<link rel="alternate" hreflang="en" href="https://example.com/pricing">
<link rel="alternate" hreflang="x-default" href="https://example.com/pricing">
\`\`\`

لا تحوّل الزائر تلقائيًا حسب بلده، لأن الزاحف غالبًا يأتي من بلد واحد ولن يرى الأخرى.

## القياس

- **Search Console**: ما يبحث عنه الناس، وكم ظهرت، وكم ضغطوا، وأخطاء الفهرسة.
- ظهور كثير وضغط قليل: حسّن العنوان والوصف.
- النتائج تأخذ أسابيع. غيّر شيئًا واحدًا وانتظر.

:::quiz
غيّرت \`/router-ax3000\` إلى \`/routers/ax3000\`. ماذا تفعل بالقديم؟
- [ ] تتركه يعطي 404
- [ ] تحويل 302
- [x] تحويل 301 إلى الجديد
> الانتقال دائم، والروابط القديمة في المواقع الأخرى تبقى تعمل وتنقل قيمتها.
:::

:::exercise html صفحة بلغتين
هذه النسخة العربية من صفحة الأسعار، ورابطها \`https://example.com/ar/pricing\`، والإنجليزية \`https://example.com/pricing\`. أضف في \`<head>\`:

1. \`canonical\` إلى النسخة العربية نفسها.
2. ثلاثة \`alternate\`: للعربية وللإنجليزية و\`x-default\` إلى الإنجليزية.
\`\`\`html starter
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>أسعار الاشتراكات</title>
</head>
<body><h1>أسعار الاشتراكات</h1></body>
</html>
\`\`\`
\`\`\`html solution
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>أسعار الاشتراكات</title>
  <link rel="canonical" href="https://example.com/ar/pricing">
  <link rel="alternate" hreflang="ar" href="https://example.com/ar/pricing">
  <link rel="alternate" hreflang="en" href="https://example.com/pricing">
  <link rel="alternate" hreflang="x-default" href="https://example.com/pricing">
</head>
<body><h1>أسعار الاشتراكات</h1></body>
</html>
\`\`\`
\`\`\`js check
const alt = (l) => $(\`link[rel=alternate][hreflang="\${l}"]\`)?.getAttribute('href')
test('الأصلية هي العربية', () => equal($('link[rel=canonical]')?.getAttribute('href'), 'https://example.com/ar/pricing'))
test('العربية', () => equal(alt('ar'), 'https://example.com/ar/pricing'))
test('الإنجليزية', () => equal(alt('en'), 'https://example.com/pricing'))
test('الافتراضية', () => equal(alt('x-default'), 'https://example.com/pricing'))
\`\`\`
:::
`;export{e as default};