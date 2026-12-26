var e=`---\r
title: صفحات الويب\r
summary: تحديات HTML وCSS وأول JavaScript في الصفحة.\r
minutes: 40\r
---\r
## أول خطوة\r
\r
:::exercise html بطاقة كتاب\r
اعرض كتابًا تحبه: اسمه في \`<h2>\`، واسم الكاتب في فقرة \`<p>\`، ورابطًا \`<a>\` نصه \`اقرأ المزيد\`. ضع كل ذلك داخل \`<article>\`.\r
\`\`\`html starter\r
<article>\r
\r
</article>\r
\`\`\`\r
\`\`\`html solution\r
<article>\r
  <h2>كليلة ودمنة</h2>\r
  <p>ابن المقفع</p>\r
  <a href="https://example.com/book">اقرأ المزيد</a>\r
</article>\r
\`\`\`\r
\`\`\`js check\r
test('العنوان \`<h2>\` داخل \`<article>\`', () => !!$('article h2') && text('article h2').length > 0)\r
test('الكاتب في فقرة', () => !!$('article p') && text('article p').length > 0)\r
test('الرابط نصه: اقرأ المزيد', () => equal(text('article a'), 'اقرأ المزيد'))\r
test('الرابط له عنوان في \`href\`', () => ($('article a').getAttribute('href') ?? '').length > 0)\r
\`\`\`\r
\`\`\`hint\r
الرابط يُكتب هكذا: \`<a href="https://example.com">النص</a>\`.\r
\`\`\`\r
:::\r
\r
:::exercise html أصلح الصفحة\r
في هذه الصفحة ثلاثة أخطاء: وسم لم يُغلق، ووسم اسمه مكتوب خطأ، ولون لا يعرفه المتصفح. الموقع يعطيك ملاحظات تحت النتيجة.\r
\`\`\`html starter\r
<h1>وصفة اليوم<h1>\r
<buton>احفظ الوصفة</buton>\r
\r
<style>\r
  h1 {\r
    color: gren;\r
  }\r
</style>\r
\`\`\`\r
\`\`\`html solution\r
<h1>وصفة اليوم</h1>\r
<button>احفظ الوصفة</button>\r
\r
<style>\r
  h1 {\r
    color: green;\r
  }\r
</style>\r
\`\`\`\r
\`\`\`js check\r
test('عنوان واحد نصه: وصفة اليوم', () => $$('h1').length === 1 && text('h1') === 'وصفة اليوم')\r
test('الزر عنصر \`<button>\` حقيقي', () => !!$('button') && equal(text('button'), 'احفظ الوصفة'))\r
test('لون العنوان أخضر', () => equal(css('h1', 'color'), 'rgb(0, 128, 0)'))\r
\`\`\`\r
:::\r
\r
:::exercise html قائمة التسوق\r
اكتب قائمة مرقّمة \`<ol>\` فيها أربعة أشياء على الأقل تريد شراءها، واجعل الأول منها مهمًا بـ \`<strong>\`.\r
\`\`\`html starter\r
<h1>قائمة التسوق</h1>\r
\r
\`\`\`\r
\`\`\`html solution\r
<h1>قائمة التسوق</h1>\r
<ol>\r
  <li><strong>خبز</strong></li>\r
  <li>حليب</li>\r
  <li>طماطم</li>\r
  <li>جبنة</li>\r
</ol>\r
\`\`\`\r
\`\`\`js check\r
test('القائمة مرقّمة', () => !!$('ol'))\r
test('فيها أربعة عناصر على الأقل', () => $$('ol > li').length >= 4)\r
test('كل عنصر فيه نص', () => $$('ol > li').every((li) => li.textContent.trim()))\r
test('العنصر الأول مهم', () => !!$('ol > li:first-child strong'))\r
\`\`\`\r
:::\r
\r
## تمرّن\r
\r
:::exercise html زر جميل\r
حوّل هذا الزر العادي بـ CSS فقط:\r
\r
1. خلفيته \`teal\` ونصه أبيض.\r
2. بلا إطار: \`border: none\`.\r
3. حوافه دائرية، بمقدار \`12px\` على الأقل.\r
4. حوله مسافة داخلية، بمقدار \`10px\` على الأقل من كل جهة.\r
\`\`\`html starter\r
<button>اطلب الآن</button>\r
\r
<style>\r
  button {\r
\r
  }\r
</style>\r
\`\`\`\r
\`\`\`html solution\r
<button>اطلب الآن</button>\r
\r
<style>\r
  button {\r
    background: teal;\r
    color: white;\r
    border: none;\r
    border-radius: 12px;\r
    padding: 12px 24px;\r
  }\r
</style>\r
\`\`\`\r
\`\`\`js check\r
test('الخلفية \`teal\`', () => equal(css('button', 'background-color'), 'rgb(0, 128, 128)'))\r
test('النص أبيض', () => equal(css('button', 'color'), 'rgb(255, 255, 255)'))\r
test('بلا إطار', () => equal(css('button', 'border-top-style'), 'none'))\r
test('الحواف دائرية', () => parseFloat(css('button', 'border-top-left-radius')) >= 12)\r
test('مسافة داخلية كافية', () => ['top', 'right', 'bottom', 'left'].every((side) => parseFloat(css('button', \`padding-\${side}\`)) >= 10))\r
\`\`\`\r
:::\r
\r
:::exercise html ثلاث بطاقات بجانب بعضها\r
ضع البطاقات الثلاث في صف واحد بـ Flexbox، وبينها فراغ \`16px\`، وكلها بالعرض نفسه.\r
\`\`\`html starter\r
<div class="cards">\r
  <div class="card">قهوة</div>\r
  <div class="card">شاي</div>\r
  <div class="card">عصير برتقال طازج</div>\r
</div>\r
\r
<style>\r
  .card {\r
    background: wheat;\r
    padding: 16px;\r
  }\r
</style>\r
\`\`\`\r
\`\`\`html solution\r
<div class="cards">\r
  <div class="card">قهوة</div>\r
  <div class="card">شاي</div>\r
  <div class="card">عصير برتقال طازج</div>\r
</div>\r
\r
<style>\r
  .cards {\r
    display: flex;\r
    gap: 16px;\r
  }\r
  .card {\r
    flex: 1;\r
    background: wheat;\r
    padding: 16px;\r
  }\r
</style>\r
\`\`\`\r
\`\`\`js check\r
const boxes = () => $$('.card').map((card) => card.getBoundingClientRect())\r
test('البطاقات في صف واحد', () => boxes().length === 3 && new Set(boxes().map((b) => Math.round(b.top))).size === 1)\r
test('بينها 16px', () => { const [a, b] = boxes().sort((x, y) => x.left - y.left); return equal(Math.round(b.left - a.right), 16) })\r
test('العرض متساوٍ', () => { const w = boxes().map((b) => b.width); return Math.max(...w) - Math.min(...w) < 1.5 })\r
\`\`\`\r
\`\`\`hint\r
الخاصية \`display: flex\` توضع على الصندوق الأب \`.cards\`، لا على البطاقات.\r
\`\`\`\r
\`\`\`hint\r
لتتساوى البطاقات في العرض: \`flex: 1\` على \`.card\`.\r
\`\`\`\r
:::\r
\r
## أصعب قليلًا\r
\r
:::exercise html مفتاح الإضاءة\r
عند الضغط على الزر:\r
\r
1. يأخذ \`<body>\` الصنف \`dark\`، ويصير نص الزر \`أضئ النور\`.\r
2. وعند الضغط مرة ثانية يُزال الصنف، ويعود النص \`أطفئ النور\`.\r
\`\`\`html starter\r
<button>أطفئ النور</button>\r
\r
<style>\r
  body.dark {\r
    background: black;\r
  }\r
</style>\r
\r
<script>\r
  const button = document.querySelector('button');\r
\r
<\/script>\r
\`\`\`\r
\`\`\`html solution\r
<button>أطفئ النور</button>\r
\r
<style>\r
  body.dark {\r
    background: black;\r
  }\r
</style>\r
\r
<script>\r
  const button = document.querySelector('button');\r
\r
  button.addEventListener('click', () => {\r
    const dark = document.body.classList.toggle('dark');\r
    button.textContent = dark ? 'أضئ النور' : 'أطفئ النور';\r
  });\r
<\/script>\r
\`\`\`\r
\`\`\`js check\r
test('الضغطة الأولى تطفئ النور', async () => { await click('button'); return document.body.classList.contains('dark') && equal(text('button'), 'أضئ النور') })\r
test('الضغطة الثانية تعيده', async () => { await click('button'); return !document.body.classList.contains('dark') && equal(text('button'), 'أطفئ النور') })\r
test('الثالثة تطفئه من جديد', async () => { await click('button'); return document.body.classList.contains('dark') })\r
\`\`\`\r
\`\`\`hint\r
\`document.body.classList.toggle('dark')\` يضيف الصنف إن غاب، ويزيله إن وُجد، ويرجع \`true\` إن أضافه.\r
\`\`\`\r
:::\r
`;export{e as default};