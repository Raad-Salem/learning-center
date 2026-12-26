var e=`---
title: map وfilter وreduce
summary: تحويل القوائم وتصفيتها وتلخيصها، وهي أكثر ما ستكتبه في React.
minutes: 18
---
بدل حلقة تكتبها كل مرة، صف **ماذا** تريد:

\`\`\`js live
const products = [
  { name: 'راوتر', price: 89, stock: 14 },
  { name: 'كابل', price: 7, stock: 0 },
  { name: 'سويتش', price: 45, stock: 30 },
];

// map: كل عنصر يتحول إلى شيء آخر، والعدد نفسه
console.log(products.map((p) => p.name));

// filter: نبقي ما يحقق الشرط
console.log(products.filter((p) => p.stock > 0));

// find: أول عنصر يحقق الشرط، أو undefined
console.log(products.find((p) => p.price < 10));

// some وevery: سؤال جوابه نعم أو لا
console.log(products.some((p) => p.stock === 0), products.every((p) => p.price > 5));

// reduce: القائمة كلها تصبح قيمة واحدة
console.log(products.reduce((sum, p) => sum + p.price * p.stock, 0));
\`\`\`

في \`reduce\`، تحمل \`sum\` الناتج حتى الآن، و\`0\` بدايته.

## السلاسل

\`\`\`js live
const names = [
  { name: 'راوتر', price: 89 }, { name: 'كابل', price: 7 }, { name: 'سويتش', price: 45 },
]
  .filter((p) => p.price > 20)
  .toSorted((a, b) => a.price - b.price)
  .map((p) => \`\${p.name}: \${p.price}\`);

console.log(names);
\`\`\`

اقرأها جملة: صفّ الغالي، ورتّبه، وحوّله إلى نص.

:::quiz
تريد زيادة كل الأسعار 10%. أي طريقة تناسب؟
- [ ] \`filter\`
- [x] \`map\`
- [ ] \`find\`
- [ ] \`reduce\`
> العدد نفسه وكل عنصر يتحول، وهذه \`map\`.
:::

:::fill
أكمل حتى تحصل على مجموع نقاط اللاعبين النشطين.
\`\`\`js
const total = players
  .[[filter]]((p) => p.active)
  .[[reduce]]((sum, p) => sum + p.points, [[0]]);
\`\`\`
> نصفّي أولًا، ثم نلخّص إلى رقم يبدأ من صفر.
:::

:::exercise js تقرير الطلبات
من \`orders\` أنشئ:

1. \`paid\`: الطلبات المدفوعة فقط (\`status\` تساوي \`'paid'\`).
2. \`revenue\`: مجموع \`total\` للطلبات المدفوعة.
3. \`labels\`: نص لكل طلب مدفوع بالشكل \`#101 ليلى\`.
\`\`\`js starter
const orders = [
  { id: 101, customer: 'ليلى', status: 'paid', total: 118 },
  { id: 102, customer: 'سامر', status: 'pending', total: 62 },
  { id: 103, customer: 'نور', status: 'paid', total: 45 },
];

\`\`\`
\`\`\`js solution
const orders = [
  { id: 101, customer: 'ليلى', status: 'paid', total: 118 },
  { id: 102, customer: 'سامر', status: 'pending', total: 62 },
  { id: 103, customer: 'نور', status: 'paid', total: 45 },
];
const paid = orders.filter((order) => order.status === 'paid');
const revenue = paid.reduce((sum, order) => sum + order.total, 0);
const labels = paid.map((order) => \`#\${order.id} \${order.customer}\`);
\`\`\`
\`\`\`js check
test('طلبان مدفوعان', () => equal(paid.map(o => o.id), [101, 103]))
test('مجموع الإيرادات', () => equal(revenue, 163))
test('النصوص', () => equal(labels, ['#101 ليلى', '#103 نور']))
test('الطلبات الأصلية كما هي', () => orders.length === 3)
\`\`\`
\`\`\`hint
احسب \`revenue\` و\`labels\` من \`paid\`، لا من \`orders\`.
\`\`\`
:::

:::project
عرض قائمة في React هو \`map\` حرفيًا: \`{products.map((p) => <ProductCard key={p.id} product={p} />)}\`. والبحث داخل القائمة \`filter\` قبلها.
:::
`;export{e as default};