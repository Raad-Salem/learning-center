var e=`---
title: كل ما في head
summary: ربط الملفات، وتوقيت السكربتات، والوصف والصورة عند مشاركة الرابط.
minutes: 13
---
\`\`\`html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>راوتر AX3000 | متجر الشبكات</title>
  <meta name="description" content="راوتر Wi-Fi 6 مع ضمان سنتين وتوصيل مجاني.">
  <link rel="canonical" href="https://example.com/ax3000">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">

  <meta property="og:title" content="راوتر AX3000">
  <meta property="og:description" content="Wi-Fi 6 لكل البيت.">
  <meta property="og:image" content="https://example.com/ax3000.jpg">

  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/main.js"><\/script>
</head>
\`\`\`

- \`description\` قد تظهر تحت العنوان في نتائج البحث.
- \`canonical\` العنوان الأصلي إذا كانت الصفحة تفتح من أكثر من رابط.
- \`og:*\` ما يظهر عند مشاركة الرابط في واتساب وفيسبوك. الصورة تحتاج رابطًا كاملًا.

## متى يعمل السكربت؟

| الكتابة | تحميل | تشغيل |
|---|---|---|
| \`<script src>\` | يوقف قراءة الصفحة | فورًا |
| \`<script defer src>\` | بالتوازي | بعد اكتمال الصفحة، بالترتيب |
| \`<script async src>\` | بالتوازي | فور وصوله، بلا ترتيب |
| \`<script type="module" src>\` | بالتوازي | مثل \`defer\` |

\`async\` يناسب سكربتًا مستقلًا مثل الإحصاءات. ولكود موقعك استخدم \`defer\` أو \`type="module"\`.

:::predict
سكربتان: \`<script async src="big.js">\` كبير وبطيء، و\`<script async src="small.js">\` صغير وسريع. كل واحد يطبع اسمه. ما الترتيب المتوقع؟ اكتب كل اسم في سطر: big أو small.
\`\`\`html
<script async src="big.js"><\/script>
<script async src="small.js"><\/script>
\`\`\`
\`\`\`text answer
small
big
\`\`\`
> \`async\` يعمل فور وصوله، فالصغير يسبق. لو كانا \`defer\` لعملا بترتيب كتابتهما.
:::

:::exercise html جاهزة للمشاركة
أكمل \`<head>\` لصفحة "دورة الشبكات":

1. وصف \`description\` بطول 50 حرفًا على الأقل.
2. \`og:title\` و\`og:image\`، والصورة برابط كامل يبدأ بـ \`https://\`.
3. رابط أصلي \`canonical\` إلى \`https://example.com/course\`.
4. السكربت \`app.js\` لا يوقف قراءة الصفحة ويعمل بعد اكتمالها.
\`\`\`html starter
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>دورة الشبكات</title>
  <script src="app.js"><\/script>
</head>
<body><h1>دورة الشبكات</h1></body>
</html>
\`\`\`
\`\`\`html solution
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>دورة الشبكات</title>
  <meta name="description" content="دورة شبكات بالعربي للمبتدئين، من عناوين IP حتى إعداد أجهزة Cisco خطوة بخطوة.">
  <meta property="og:title" content="دورة الشبكات">
  <meta property="og:image" content="https://example.com/course.jpg">
  <link rel="canonical" href="https://example.com/course">
  <script defer src="app.js"><\/script>
</head>
<body><h1>دورة الشبكات</h1></body>
</html>
\`\`\`
\`\`\`js check
test('الوصف 50 حرفًا على الأقل', () => ($('meta[name=description]')?.content.length ?? 0) >= 50)
test('\`og:title\` موجود', () => !!$('meta[property="og:title"]')?.content)
test('\`og:image\` برابط كامل', () => $('meta[property="og:image"]')?.content.startsWith('https://') ?? false)
test('الرابط الأصلي', () => $('link[rel=canonical]')?.getAttribute('href') === 'https://example.com/course')
test('السكربت \`defer\` أو \`module\`', () => { const s = $('script[src="app.js"]'); return !!s && (s.defer || s.type === 'module') && !s.async })
\`\`\`
:::
`;export{e as default};