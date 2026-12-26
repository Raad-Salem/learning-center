var e=`---
title: القوائم والعرض الشرطي
summary: من مصفوفة إلى عناصر، ولماذا يحتاج كل عنصر key.
minutes: 13
---
\`\`\`react live
const products = [
  { id: 1, name: 'راوتر', stock: 14 },
  { id: 2, name: 'كابل', stock: 0 },
  { id: 3, name: 'سويتش', stock: 30 },
];

export default function App() {
  if (products.length === 0) return <p>لا منتجات بعد</p>;

  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          {product.name} {product.stock === 0 ? <em>نفد</em> : \`(\${product.stock})\`}
        </li>
      ))}
    </ul>
  );
}
\`\`\`

## لماذا key؟

عندما تتغير القائمة يحتاج React أن يعرف أي عنصر هو نفسه من المرة السابقة. استخدم رقمًا ثابتًا من البيانات. رقم الترتيب \`index\` يسبب مشاكل عند الحذف أو إعادة الترتيب: ينتقل نص حقل أو حالة عنصر إلى جاره.

## ثلاث طرق للشرط

- \`if (...) return\` مبكر: للشاشة كلها، مثل التحميل.
- \`شرط ? أ : ب\`: واحد من اثنين.
- \`شرط && أ\`: يظهر أو لا. تأكد أن الشرط \`true/false\` لا رقم.

:::quiz
\`{messages.length && <Badge />}\` والقائمة فارغة. ماذا يظهر؟
- [ ] لا شيء
- [x] الرقم 0
- [ ] خطأ
> \`0 && ...\` تعطي 0، وReact يعرض الأرقام. اكتب \`messages.length > 0 &&\`.
:::

:::exercise react قائمة مع تصفية
1. اعرض المنتجات في \`<ul>\`، ولكل \`<li>\` اسم المنتج و\`key\`.
2. الـ checkbox "المتوفر فقط" يخفي ما \`stock\` عنده صفر.
3. إذا لم يبق شيء اعرض \`<p>لا نتائج</p>\` بدل القائمة.
4. حقل البحث يصفّي بالاسم مع الفلتر السابق.
\`\`\`react starter
import { useState } from 'react';

const products = [
  { id: 1, name: 'راوتر منزلي', stock: 14 },
  { id: 2, name: 'كابل شبكة', stock: 0 },
  { id: 3, name: 'راوتر مكتبي', stock: 0 },
  { id: 4, name: 'سويتش', stock: 30 },
];

export default function App() {
  return (
    <>
      <input type="search" aria-label="بحث" />
      <label><input type="checkbox" /> المتوفر فقط</label>
    </>
  );
}
\`\`\`
\`\`\`react solution
import { useState } from 'react';

const products = [
  { id: 1, name: 'راوتر منزلي', stock: 14 },
  { id: 2, name: 'كابل شبكة', stock: 0 },
  { id: 3, name: 'راوتر مكتبي', stock: 0 },
  { id: 4, name: 'سويتش', stock: 30 },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const shown = products.filter(
    (p) => p.name.includes(query) && (!onlyAvailable || p.stock > 0),
  );

  return (
    <>
      <input type="search" aria-label="بحث" value={query} onChange={(e) => setQuery(e.target.value)} />
      <label>
        <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} /> المتوفر فقط
      </label>
      {shown.length === 0 ? (
        <p>لا نتائج</p>
      ) : (
        <ul>{shown.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      )}
    </>
  );
}
\`\`\`
\`\`\`js check
const names = () => $$('li').map(l => text(l))
test('كل المنتجات في البداية', () => names().length === 4 && names()[0].includes('راوتر منزلي'))
test('يوجد \`key\`', () => /key=\\{(?!i\\b|index\\b)/.test(source))
test('المتوفر فقط', async () => { await click('[type=checkbox]'); return names().length === 2 && names().every(n => /منزلي|سويتش/.test(n)) })
test('البحث مع الفلتر', async () => { await type('[type=search]', 'راوتر'); return names().length === 1 && names()[0].includes('منزلي') })
test('رسالة عند عدم وجود نتائج', async () => { await type('[type=search]', 'طابعة'); return !$('ul') && equal(text('p'), 'لا نتائج') })
\`\`\`
:::
`;export{e as default};