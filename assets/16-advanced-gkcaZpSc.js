var e=`---
title: ما بعد الأساسيات
summary: الرموز الخاصة، والخصائص العامة، وdata وtemplate، وعناصر تصنعها بنفسك.
minutes: 14
---
## الرموز الخاصة

\`<\` و\`&\` لهما معنى في HTML. لتكتبهما كنص استخدم \`&lt;\` و\`&amp;\`. ومن الرموز المفيدة: \`&nbsp;\` مسافة لا ينكسر السطر عندها، و\`&copy;\` رمز الحقوق.

:::warning من هنا تبدأ ثغرة XSS
إذا وضعت نصًا كتبه مستخدم داخل الصفحة كما هو، وكان فيه \`<script>\` أو \`<img onerror=…>\`، فسيعمل كأنه كودك. React يحوّل الرموز تلقائيًا، إلا إذا استخدمت \`dangerouslySetInnerHTML\`.
:::

## خصائص تعمل على كل العناصر

| الخاصية | عملها |
|---|---|
| \`class\` و\`id\` | للتنسيق والوصول من JavaScript |
| \`hidden\` | يخفي العنصر عن الجميع |
| \`lang\` و\`dir\` | لجزء بلغة أو اتجاه مختلف. \`dir="auto"\` يختار حسب النص |
| \`tabindex="0"\` | يجعل عنصرًا يستقبل التركيز. تجنب الأرقام الموجبة |
| \`inert\` | يعطّل جزءًا كاملًا من الصفحة |
| \`contenteditable\` | يجعل المحتوى قابلًا للتعديل |

## بيانات على العنصر

\`\`\`html live
<button data-product-id="42" data-price="28">أضف للسلة</button>
<p id="out"></p>
<script>
  const button = document.querySelector('button');
  button.addEventListener('click', () => {
    // data-product-id يصبح productId
    document.querySelector('#out').textContent =
      \`منتج \${button.dataset.productId} بسعر \${button.dataset.price}\`;
  });
<\/script>
\`\`\`

كل قيم \`dataset\` نصوص، حتى الأرقام.

## template

HTML لا يظهر حتى تنسخه بنفسك:

\`\`\`html live
<ul id="list"></ul>
<template id="row"><li><strong></strong></li></template>
<script>
  const row = document.querySelector('#row');
  for (const name of ['ليلى', 'سامر']) {
    const copy = row.content.cloneNode(true);
    copy.querySelector('strong').textContent = name;
    document.querySelector('#list').append(copy);
  }
<\/script>
\`\`\`

## عنصر من صنعك

\`\`\`html live
<hello-card name="نور"></hello-card>
<script>
  // الاسم يجب أن يحتوي شرطة
  customElements.define('hello-card', class extends HTMLElement {
    connectedCallback() {
      this.textContent = \`أهلًا \${this.getAttribute('name')}\`;
    }
  });
<\/script>
\`\`\`

:::quiz
تريد أن تعرض للزائر النص \`<br>\` كما هو. ماذا تكتب؟
- [ ] \`<br>\`
- [ ] \`"<br>"\`
- [x] \`&lt;br&gt;\`
- [ ] \`\\<br\\>\`
> \`&lt;\` تعرض \`<\` و\`&gt;\` تعرض \`>\` دون أن يعتبرها المتصفح وسمًا.
:::

:::exercise html بطاقات من قالب
عندك \`<template>\` جاهز ومصفوفة منتجات. أكمل السكربت ليضيف بطاقة لكل منتج داخل \`#shop\`، وضع رقم المنتج في \`data-id\` على عنصر \`<article>\`.
\`\`\`html starter
<div id="shop"></div>
<template id="card">
  <article><h3></h3><p></p></article>
</template>
<script>
  const products = [
    { id: 1, name: 'راوتر', price: 89 },
    { id: 2, name: 'سويتش', price: 45 },
  ];
  const card = document.querySelector('#card');
  for (const product of products) {
    const copy = card.content.cloneNode(true);
    // اكتب الاسم والسعر ورقم المنتج، ثم أضف النسخة إلى الصفحة

  }
<\/script>
\`\`\`
\`\`\`html solution
<div id="shop"></div>
<template id="card">
  <article><h3></h3><p></p></article>
</template>
<script>
  const products = [
    { id: 1, name: 'راوتر', price: 89 },
    { id: 2, name: 'سويتش', price: 45 },
  ];
  const card = document.querySelector('#card');
  for (const product of products) {
    const copy = card.content.cloneNode(true);
    copy.querySelector('h3').textContent = product.name;
    copy.querySelector('p').textContent = \`\${product.price} دينار\`;
    copy.querySelector('article').dataset.id = product.id;
    document.querySelector('#shop').append(copy);
  }
<\/script>
\`\`\`
\`\`\`js check
test('بطاقتان في الصفحة', () => $$('#shop article').length === 2)
test('أسماء المنتجات', () => equal($$('#shop h3').map(h => text(h)), ['راوتر', 'سويتش']))
test('الأسعار ظاهرة', () => $$('#shop p')[0]?.textContent.includes('89') && $$('#shop p')[1]?.textContent.includes('45'))
test('\`data-id\` على كل بطاقة', () => equal($$('#shop article').map(a => a.dataset.id), ['1', '2']))
\`\`\`
\`\`\`hint
داخل النسخة \`copy\` استخدم \`copy.querySelector('h3').textContent = product.name\`.
\`\`\`
\`\`\`hint
لا تظهر النسخة حتى تضيفها: \`document.querySelector('#shop').append(copy)\`.
\`\`\`
:::
`;export{e as default};