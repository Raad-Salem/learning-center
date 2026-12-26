var e=`---
title: التحكم بالصفحة (DOM)
summary: الوصول إلى عناصر الصفحة وتغييرها وإضافة غيرها.
minutes: 15
---
المتصفح يحوّل HTML إلى شجرة كائنات اسمها **DOM**. وعندما تغيّر الشجرة تتغير الصفحة فورًا.

\`\`\`html live
<h1 id="title">قبل</h1>
<ul class="list"><li>واحد</li></ul>
<script>
  // الوصول بنفس محددات CSS
  const title = document.querySelector('#title');
  title.textContent = 'بعد';
  title.style.color = 'teal';
  title.classList.add('big');

  // إضافة عنصر
  const item = document.createElement('li');
  item.textContent = 'اثنان';
  document.querySelector('.list').append(item);

  // كل العناصر المطابقة
  for (const li of document.querySelectorAll('li')) {
    console.log(li.textContent);
  }
<\/script>
<style>.big { font-size: 2.5rem; }</style>
\`\`\`

| تريد | تكتب |
|---|---|
| أول عنصر | \`document.querySelector('.card')\` |
| كل العناصر | \`document.querySelectorAll('.card')\` |
| تغيير النص | \`el.textContent = '...'\` |
| خاصية | \`el.setAttribute('href', '/x')\` أو \`el.href\` |
| صنف | \`el.classList.add / remove / toggle\` |
| حذف | \`el.remove()\` |

إذا لم يجد \`querySelector\` شيئًا يعيد \`null\`، وبعدها \`null.textContent\` تعطي \`TypeError\`. تأكد من المحدد، ومن أن السكربت يعمل بعد وجود العنصر.

:::warning innerHTML والنص من المستخدم
\`innerHTML\` تفسّر ما تعطيه كـ HTML. إذا كان فيه نص كتبه مستخدم، فقد يحقن كودًا في صفحتك. استخدم \`textContent\` للنصوص.
:::

:::quiz
\`document.querySelector('.price').textContent = '5'\` أعطى \`Cannot set properties of null\`. ما السبب؟
- [ ] \`textContent\` تقبل الأرقام فقط
- [x] لا يوجد عنصر صنفه \`price\` لحظة التنفيذ
- [ ] يجب استخدام \`innerHTML\`
- [ ] يوجد أكثر من عنصر \`price\`
> \`querySelector\` أعادت \`null\`، ولا يمكن وضع خاصية عليه.
:::

:::exercise html ارسم قائمة من بيانات
أكمل السكربت:

1. لكل منتج أضف \`<li>\` في \`#products\` نصها \`راوتر: 89\`.
2. المنتج الذي \`stock\` عنده صفر يأخذ الصنف \`out\`.
3. اكتب عدد المنتجات في \`#count\`.
\`\`\`html starter
<p>العدد: <span id="count"></span></p>
<ul id="products"></ul>

<style>.out { color: #a8261c; text-decoration: line-through; }</style>
<script>
  const products = [
    { name: 'راوتر', price: 89, stock: 14 },
    { name: 'كابل', price: 7, stock: 0 },
    { name: 'سويتش', price: 45, stock: 30 },
  ];

<\/script>
\`\`\`
\`\`\`html solution
<p>العدد: <span id="count"></span></p>
<ul id="products"></ul>

<style>.out { color: #a8261c; text-decoration: line-through; }</style>
<script>
  const products = [
    { name: 'راوتر', price: 89, stock: 14 },
    { name: 'كابل', price: 7, stock: 0 },
    { name: 'سويتش', price: 45, stock: 30 },
  ];
  const list = document.querySelector('#products');
  for (const product of products) {
    const item = document.createElement('li');
    item.textContent = \`\${product.name}: \${product.price}\`;
    if (product.stock === 0) item.classList.add('out');
    list.append(item);
  }
  document.querySelector('#count').textContent = products.length;
<\/script>
\`\`\`
\`\`\`js check
test('ثلاثة عناصر بالنص المطلوب', () => equal($$('#products li').map(l => text(l)), ['راوتر: 89', 'كابل: 7', 'سويتش: 45']))
test('المنتج النافد فقط له الصنف \`out\`', () => equal($$('#products .out').map(l => text(l)), ['كابل: 7']))
test('العدد', () => equal(text('#count'), '3'))
\`\`\`
:::

:::project
في React لا تكتب \`createElement\` ولا \`append\`. تصف الشكل المطلوب، وReact يعدّل الـ DOM عنك. لكنه تحت الغطاء يفعل ما فعلته الآن بالضبط.
:::
`;export{e as default};