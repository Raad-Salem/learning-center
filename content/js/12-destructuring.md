---
title: التفكيك والنشر
summary: استخراج القيم من الكائنات والمصفوفات في سطر واحد.
minutes: 11
---
```js live
const user = { name: 'نور', city: 'إربد', role: 'admin' };

const { name, city } = user;
console.log(name, city);

// اسم آخر، وقيمة افتراضية
const { role: job, phone = 'لا يوجد' } = user;
console.log(job, phone);

// الباقي في كائن جديد
const { role, ...rest } = user;
console.log(rest);
```

والمصفوفات حسب **الترتيب**:

```js live
const [first, second, ...others] = [10, 20, 30, 40];
console.log(first, second, others);

let a = 1, b = 2;
[a, b] = [b, a]; // تبديل
console.log(a, b);
```

## في معاملات الدالة

بدل `order.id` و`order.total` في كل سطر:

```js live
const describe = ({ id, total, note = 'بلا ملاحظات' }) => `#${id}: ${total} (${note})`;
console.log(describe({ id: 7, total: 120 }));

// ... في المعاملات تجمع كل القيم في مصفوفة
const sum = (...numbers) => numbers.reduce((s, n) => s + n, 0);
console.log(sum(1, 2, 3, 4));
```

:::project
كل مكوّن React يبدأ بهذا: `function Card({ title, children })`. و`const [open, setOpen] = useState(false)` تفكيك مصفوفة من عنصرين، ولهذا تختار أنت الاسمين.
:::

:::fill
أكمل حتى تأخذ `city` من داخل `address`، وتسمي `name` باسم `fullName`.
```js
const { name: [[fullName]], address: { [[city]] } } = customer;
```
> بعد النقطتين يأتي الاسم الجديد، أو تفكيك أعمق.
:::

:::exercise js تحديث بدون تعديل الأصل
اكتب دالتين لا تعدّلان ما يصلهما:

1. `withoutPassword(user)`: نفس المستخدم بلا `password`.
2. `setQuantity(cart, id, quantity)`: سلة جديدة تغيّرت فيها `quantity` للمنتج الذي رقمه `id` فقط.
```js starter
const withoutPassword = (user) => {

};

const setQuantity = (cart, id, quantity) => {

};
```
```js solution
const withoutPassword = ({ password, ...safe }) => safe;

const setQuantity = (cart, id, quantity) =>
  cart.map((item) => (item.id === id ? { ...item, quantity } : item));
```
```js check
test('حذف كلمة السر من النسخة', () => equal(withoutPassword({ id: 1, name: 'x', password: 's' }), { id: 1, name: 'x' }))
test('المستخدم الأصلي لم يتغير', () => { const u = { id: 1, password: 's' }; withoutPassword(u); return equal(u, { id: 1, password: 's' }) })
test('تغيير الكمية المطلوبة فقط', () => equal(setQuantity([{ id: 1, quantity: 1 }, { id: 2, quantity: 1 }], 2, 5), [{ id: 1, quantity: 1 }, { id: 2, quantity: 5 }]))
test('السلة الأصلية لم تتغير', () => { const c = [{ id: 1, quantity: 1 }]; setQuantity(c, 1, 9); return equal(c[0].quantity, 1) })
```
```hint
للأولى: فكّك `password` وحدها، والباقي في `...safe`، ثم أعد `safe`.
```
```hint
للثانية: `map` تعيد لكل عنصر إما نفسه أو `{ ...item, quantity }`.
```
:::
