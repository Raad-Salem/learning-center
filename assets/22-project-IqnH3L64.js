var e=`---
title: مشروع: سلة مشتريات
summary: تطبيق كامل بلا مكتبات: حالة، ورسم، وأحداث، وحساب.
minutes: 45
---
تبني متجرًا صغيرًا. لا شيء جديد هنا، فكل جزء مرّ عليك. استخدم نمط الحالة ثم الرسم من درس "الحالة ثم الرسم".

:::exercise html متجر الشبكات
**المنتجات:** لكل منتج زر \`أضف\` فيه \`data-id\` برقم المنتج.

**السلة (\`#cart\`):** لكل منتج مضاف \`<li>\` فيه الاسم والكمية وزر \`.remove\` فيه \`data-id\`.

1. الضغط على \`أضف\` يضيف المنتج، أو يزيد كميته إذا كان موجودًا.
2. زر الحذف ينقص واحدًا، ويزيل السطر عندما تصل الكمية إلى صفر.
3. \`#total\` يعرض مجموع السعر ضرب الكمية.
4. عندما تكون السلة فارغة، يظهر \`#empty\` (استخدم الخاصية \`hidden\`).

صيغة نص السطر حرة، لكن يجب أن يظهر الاسم والكمية.
\`\`\`html starter
<div id="products"></div>
<h2>السلة</h2>
<p id="empty">السلة فارغة</p>
<ul id="cart"></ul>
<p>المجموع: <strong id="total">0</strong></p>

<script>
  const products = [
    { id: 1, name: 'راوتر', price: 89 },
    { id: 2, name: 'سويتش', price: 45 },
    { id: 3, name: 'كابل', price: 7 },
  ];
  let cart = []; // عناصرها { id, quantity }

  function render() {

  }

  render();
<\/script>
\`\`\`
\`\`\`html solution
<div id="products"></div>
<h2>السلة</h2>
<p id="empty">السلة فارغة</p>
<ul id="cart"></ul>
<p>المجموع: <strong id="total">0</strong></p>

<script>
  const products = [
    { id: 1, name: 'راوتر', price: 89 },
    { id: 2, name: 'سويتش', price: 45 },
    { id: 3, name: 'كابل', price: 7 },
  ];
  let cart = []; // عناصرها { id, quantity }

  const find = (id) => products.find((p) => p.id === id);
  const button = (label, id, className) => {
    const element = document.createElement('button');
    element.textContent = label;
    element.dataset.id = id;
    if (className) element.className = className;
    return element;
  };

  function add(id) {
    const exists = cart.some((item) => item.id === id);
    cart = exists
      ? cart.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart, { id, quantity: 1 }];
    render();
  }

  function remove(id) {
    cart = cart
      .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
      .filter((item) => item.quantity > 0);
    render();
  }

  function render() {
    document.querySelector('#products').replaceChildren(
      ...products.map((product) => {
        const row = document.createElement('p');
        row.append(\`\${product.name} (\${product.price}) \`, button('أضف', product.id));
        return row;
      }),
    );
    document.querySelector('#cart').replaceChildren(
      ...cart.map((item) => {
        const row = document.createElement('li');
        row.append(\`\${find(item.id).name} × \${item.quantity} \`, button('احذف واحدًا', item.id, 'remove'));
        return row;
      }),
    );
    document.querySelector('#empty').hidden = cart.length > 0;
    document.querySelector('#total').textContent = cart.reduce(
      (sum, item) => sum + find(item.id).price * item.quantity,
      0,
    );
  }

  document.querySelector('#products').addEventListener('click', (event) => {
    if (event.target.matches('button')) add(Number(event.target.dataset.id));
  });
  document.querySelector('#cart').addEventListener('click', (event) => {
    if (event.target.matches('.remove')) remove(Number(event.target.dataset.id));
  });
  render();
<\/script>
\`\`\`
\`\`\`js check
const add = (id) => click(\`#products button[data-id="\${id}"]\`)
const remove = (id) => click(\`#cart .remove[data-id="\${id}"]\`)
const rows = () => $$('#cart li').map(l => text(l))
test('زر لكل منتج', () => equal($$('#products button[data-id]').length, 3))
test('السلة فارغة في البداية', () => !$('#empty').hidden && rows().length === 0 && text('#total') === '0')
test('إضافة منتج', async () => { await add(1); return rows().length === 1 && rows()[0].includes('راوتر') && $('#empty').hidden && equal(text('#total'), '89') })
test('إضافة نفس المنتج تزيد الكمية', async () => { await add(1); return rows().length === 1 && rows()[0].includes('2') && equal(text('#total'), '178') })
test('إضافة منتج آخر', async () => { await add(3); return rows().length === 2 && equal(text('#total'), '185') })
test('الحذف ينقص الكمية', async () => { await remove(1); return rows().length === 2 && equal(text('#total'), '96') })
test('السطر يختفي عند الصفر', async () => { await remove(1); await remove(3); return rows().length === 0 && !$('#empty').hidden && equal(text('#total'), '0') })
\`\`\`
\`\`\`hint
اكتب \`add(id)\` و\`remove(id)\` تغيّران \`cart\` ثم تستدعيان \`render()\`، ولا تلمسان الصفحة مباشرة.
\`\`\`
\`\`\`hint
الأزرار تُعاد كل مرة ترسم. ضع مستمعًا واحدًا على \`#products\` وآخر على \`#cart\`، واقرأ \`event.target.dataset.id\`.
\`\`\`
:::

بعد النجاح، أضف بنفسك: حفظ السلة في \`localStorage\`، ثم كوبون خصم. وبعدها انتقل إلى TypeScript، ثم أعد بناء نفس السلة في React، وسترى كم سطرًا اختفى.
`;export{e as default};