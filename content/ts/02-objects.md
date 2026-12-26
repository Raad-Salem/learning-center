---
title: أنواع الكائنات والمصفوفات
summary: وصف شكل البيانات بـ type وinterface، والخصائص الاختيارية.
minutes: 14
---
```ts live
type Product = {
  id: number;
  name: string;
  price: number;
  description?: string;      // اختيارية: string | undefined
  readonly createdAt: string; // لا تُعدّل بعد الإنشاء
};

const router: Product = { id: 1, name: 'راوتر', price: 89, createdAt: '2026-01-01' };

const cart: Product[] = [router];
console.log(cart.map((p) => p.name));

// قد لا يوجد وصف، فالمترجم يجبرك على التعامل مع ذلك
console.log(router.description?.length ?? 'بلا وصف');
```

جرّب كتابة `router.pric` أو حذف `price` من الكائن، ثم شغّل.

## type أم interface؟

كلاهما يصف كائنًا. `interface` تُمدّد بـ `extends`. و`type` تستطيع أيضًا وصف الاتحادات والدوال. اختر واحدة والتزم بها في المشروع.

```ts
interface User { id: number; name: string }
interface Admin extends User { permissions: string[] }

type Point = [number, number];                 // tuple: طول وترتيب ثابتان
type Prices = Record<string, number>;          // مفاتيح نصية وقيم أرقام
type OnSelect = (product: Product) => void;    // نوع دالة
```

:::note القراءة من مصفوفة
`cart[5]` قد لا يوجد. مع `noUncheckedIndexedAccess` يكون نوعها `Product | undefined`، فتفحصها قبل الاستخدام. هذا الخيار مفعّل هنا.
:::

:::quiz
ما نوع `user.phone` في `type User = { phone?: string }`؟
- [ ] `string`
- [ ] `string | null`
- [x] `string | undefined`
- [ ] `any`
> علامة `?` تعني قد لا توجد الخاصية، وقراءتها حينها تعطي `undefined`.
:::

:::exercise ts نوع الطلب
1. عرّف النوع `Order`: `id` رقم، و`customer` نص، و`items` مصفوفة نصوص، و`note` نص اختياري.
2. اكتب `summary(order)` تعيد مثل `#7 ليلى: 2`، والرقم الأخير عدد المنتجات. إذا وُجدت ملاحظة أضفها بين قوسين: `#7 ليلى: 2 (مستعجل)`.
```ts starter
type Order = {};

function summary(order: Order): string {
  return '';
}
```
```ts solution
type Order = {
  id: number;
  customer: string;
  items: string[];
  note?: string;
};

function summary(order: Order): string {
  const base = `#${order.id} ${order.customer}: ${order.items.length}`;
  return order.note ? `${base} (${order.note})` : base;
}
```
```js check
//+ الملاحظة اختيارية :: const o1: Order = { id: 1, customer: 'x', items: [] };
//- العميل مطلوب :: const o2: Order = { id: 1, items: [] };
//- المنتجات نصوص فقط :: const o3: Order = { id: 1, customer: 'x', items: [5] };
//- لا خصائص زائدة :: const o4: Order = { id: 1, customer: 'x', items: [], color: 'red' };
test('بدون ملاحظة', () => equal(summary({ id: 7, customer: 'ليلى', items: ['a', 'b'] }), '#7 ليلى: 2'))
test('مع ملاحظة', () => equal(summary({ id: 7, customer: 'ليلى', items: ['a'], note: 'مستعجل' }), '#7 ليلى: 1 (مستعجل)'))
```
:::
