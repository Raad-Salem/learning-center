var e=`---
title: القواعد والمحددات
summary: كيف تختار عنصرًا وتعطيه شكلًا، ومن يفوز عندما تتعارض قاعدتان.
minutes: 15
---
القاعدة: **محدد** يختار العناصر، و**خصائص** تغيّر شكلها.

\`\`\`html live
<h1>متجر الشبكات</h1>
<p class="lead">أجهزة للبيت والمكتب.</p>
<p>توصيل مجاني.</p>

<style>
  h1 { color: teal; }
  .lead { font-size: 1.4rem; }
  p:hover { background: #e3f4ed; }
</style>
\`\`\`

في المشاريع يكون CSS في ملف منفصل مربوط بـ \`<link rel="stylesheet" href="style.css">\`.

| المحدد | يختار |
|---|---|
| \`p\` | كل الفقرات |
| \`.card\` | كل ما له \`class="card"\` |
| \`#menu\` | العنصر الذي \`id\` له \`menu\` |
| \`.card h2\` | كل \`h2\` داخل \`.card\` بأي عمق |
| \`.card > h2\` | الأبناء المباشرين فقط |
| \`input[type="email"]\` | حسب خاصية |
| \`li:first-child\` و\`li:nth-child(2n)\` | حسب الموقع |
| \`a:hover\` و\`button:focus-visible\` | حسب الحالة |
| \`form:has(:invalid)\` | نموذج داخله حقل خاطئ |

## من يفوز؟

عند التعارض: الأكثر **تحديدًا** يفوز. \`#id\` أقوى من \`.class\`، و\`.class\` أقوى من اسم العنصر. وعند التساوي يفوز **الأخير** في الملف.

\`!important\` يكسر الترتيب كله، وتحتاج \`!important\` آخر لتتغلب عليه. إذا احتجته، فالغالب أن المحدد الآخر أقوى من اللازم.

:::quiz
\`<p class="note">\` وعندنا \`.note { color: red }\` ثم بعدها \`p { color: blue }\`. ما اللون؟
- [x] أحمر
- [ ] أزرق
- [ ] مزيج
> المحدد بالصنف أقوى من اسم العنصر، فالترتيب لا يهم هنا.
:::

:::exercise html لوّن القائمة
بدون تعديل HTML، اكتب CSS:

1. كل \`li\` لونه \`rgb(20, 33, 61)\`.
2. العنصر صاحب الصنف \`active\` خلفيته \`rgb(227, 244, 237)\`.
3. الرابط داخل \`nav\` بلا خط تحته (\`text-decoration: none\`)، أما الرابط خارجها فيبقى كما هو.
\`\`\`html starter
<nav>
  <ul>
    <li><a href="#1">الرئيسية</a></li>
    <li class="active"><a href="#2">الأسعار</a></li>
  </ul>
</nav>
<p><a href="#3">الشروط</a></p>

<style>

</style>
\`\`\`
\`\`\`html solution
<nav>
  <ul>
    <li><a href="#1">الرئيسية</a></li>
    <li class="active"><a href="#2">الأسعار</a></li>
  </ul>
</nav>
<p><a href="#3">الشروط</a></p>

<style>
  li { color: rgb(20, 33, 61); }
  .active { background: rgb(227, 244, 237); }
  nav a { text-decoration: none; }
</style>
\`\`\`
\`\`\`js check
test('لون العناصر', () => $$('li').every(l => css(l, 'color') === 'rgb(20, 33, 61)'))
test('خلفية العنصر النشط فقط', () => css('.active', 'background-color') === 'rgb(227, 244, 237)' && css('li:not(.active)', 'background-color') !== 'rgb(227, 244, 237)')
test('روابط \`nav\` بلا خط', () => $$('nav a').every(a => css(a, 'text-decoration-line') === 'none'))
test('الرابط الخارجي بقي كما هو', () => css('p a', 'text-decoration-line') === 'underline')
\`\`\`
:::
`;export{e as default};