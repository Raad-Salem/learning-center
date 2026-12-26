var e=`---
title: أنواع مشتقة
summary: بناء نوع من نوع آخر، فلا تكرر نفسك ولا تنسى التحديث.
minutes: 12
---
\`\`\`ts live
type User = { id: number; name: string; email: string; password: string };

type NewUser = Omit<User, 'id'>;            // بلا id
type PublicUser = Pick<User, 'id' | 'name'>; // هاتان فقط
type UserPatch = Partial<NewUser>;           // كلها اختيارية
type Frozen = Readonly<User>;

const patch: UserPatch = { name: 'نور' };
const shown: PublicUser = { id: 1, name: 'ليلى' };
console.log(patch, shown);
\`\`\`

أضف حقلًا إلى \`User\` فتتحدث الأنواع الأربعة وحدها.

## من القيمة إلى النوع

\`\`\`ts live
const STATUSES = ['pending', 'paid', 'cancelled'] as const;
type Status = (typeof STATUSES)[number]; // 'pending' | 'paid' | 'cancelled'

const isStatus = (text: string): text is Status =>
  (STATUSES as readonly string[]).includes(text);

const input: string = 'paid';
if (isStatus(input)) {
  const status: Status = input; // ضاق النوع
  console.log('حالة معروفة:', status);
}
\`\`\`

- \`as const\` تثبّت القيم حرفيًا.
- \`typeof\` هنا تأخذ نوع متغير.
- \`text is Status\` حارس نوع: إذا أعادت الدالة \`true\` ضاق النوع.

ومن المفيد أيضًا \`ReturnType<typeof fn>\` و\`Awaited<Promise<T>>\`.

:::warning as تُسكت المترجم
\`value as User\` لا تحوّل شيئًا ولا تفحص شيئًا. تقول للمترجم: ثق بي. إذا أخطأت فالخطأ يظهر عند المستخدم. ومثلها \`!\` في \`user!.name\`.
:::

:::quiz
نموذج تعديل يرسل بعض حقول المستخدم فقط. ما النوع؟
- [ ] \`Required<User>\`
- [x] \`Partial<User>\`
- [ ] \`Readonly<User>\`
- [ ] \`Record<string, User>\`
> \`Partial\` تجعل كل الحقول اختيارية.
:::

:::exercise ts أنواع المنتج
من \`Product\`، وبدون إعادة كتابة الحقول:

1. \`ProductForm\`: كل الحقول ما عدا \`id\` و\`createdAt\`.
2. \`ProductPreview\`: فقط \`id\` و\`name\`.
3. \`update(product, changes)\`: تعيد منتجًا جديدًا فيه التغييرات. \`changes\` بعض حقول \`ProductForm\`.
\`\`\`ts starter
type Product = {
  id: number;
  name: string;
  price: number;
  createdAt: string;
};

type ProductForm = unknown;
type ProductPreview = unknown;

function update(product: Product, changes: unknown): Product {
  return product;
}
\`\`\`
\`\`\`ts solution
type Product = {
  id: number;
  name: string;
  price: number;
  createdAt: string;
};

type ProductForm = Omit<Product, 'id' | 'createdAt'>;
type ProductPreview = Pick<Product, 'id' | 'name'>;

function update(product: Product, changes: Partial<ProductForm>): Product {
  return { ...product, ...changes };
}
\`\`\`
\`\`\`js check
//+ النموذج فيه الاسم والسعر :: const f1: ProductForm = { name: 'x', price: 1 };
//- النموذج بلا id :: const f2: ProductForm = { id: 1, name: 'x', price: 1 };
//- المعاينة بلا سعر :: const v1: ProductPreview = { id: 1, name: 'x', price: 1 };
//- لا يمكن تغيير id :: update({ id: 1, name: 'x', price: 1, createdAt: '' }, { id: 2 });
//+ تغيير السعر وحده :: update({ id: 1, name: 'x', price: 1, createdAt: '' }, { price: 9 });
test('التحديث في نسخة جديدة', () => { const p = { id: 1, name: 'x', price: 1, createdAt: 'd' }; const n = update(p, { price: 9 }); return p.price === 1 && equal(n, { id: 1, name: 'x', price: 9, createdAt: 'd' }) })
\`\`\`
:::
`;export{e as default};