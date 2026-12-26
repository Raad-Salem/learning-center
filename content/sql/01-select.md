---
title: قراءة البيانات
summary: الجداول والصفوف، وSELECT مع WHERE وORDER BY.
minutes: 14
---
قاعدة البيانات جداول، والجدول أعمدة وصفوف. **SQL** لغة تسأل بها: تصف ما تريد، والقاعدة تقرر كيف تجلبه.

في هذا المسار تعمل على قاعدة **PostgreSQL** حقيقية داخل متصفحك، وهي نفس القاعدة التي يستخدمها Supabase. فيها أربعة جداول لمتجر:

| الجدول | أعمدته |
|---|---|
| `customers` | `id, name, city, joined_at` |
| `products` | `id, name, category, price, stock` |
| `orders` | `id, customer_id, status, created_at` |
| `order_items` | `order_id, product_id, quantity` |

```sql live
select name, price
from products
where price > 30 and stock > 0
order by price desc
limit 3;
```

عدّل الشرط وجرّب. ثم جرّب `select * from customers;`.

- `=` تساوي، و`<>` لا تساوي.
- `in ('عمّان', 'إربد')` واحدة من قائمة.
- `between 10 and 50` مدى يشمل الطرفين.
- `ilike '%router%'` بحث نصي بلا فرق بين الحروف الكبيرة والصغيرة. `%` تعني أي شيء.
- النصوص بين `'` مفردة. أما `"` المزدوجة فلأسماء الأعمدة.

:::warning null ليست قيمة
`phone = null` لا تجد شيئًا أبدًا. اكتب `phone is null` أو `is not null`.
:::

:::quiz
لماذا تتجنب `select *` في كود التطبيق؟
- [ ] لأنها ممنوعة
- [x] تجلب أعمدة لا تحتاجها، وتزيد عندما يكبر الجدول، وقد تكشف بيانات حساسة
- [ ] لأنها لا تعمل مع `where`
> للتجربة ممتازة. في التطبيق سمِّ ما تحتاجه.
:::

:::exercise sql زبائن عمّان
اعرض `name` و`joined_at` للزبائن من `عمّان`، والأحدث انضمامًا أولًا.
```sql starter
select name
from customers;
```
```sql solution
select name, joined_at
from customers
where city = 'عمّان'
order by joined_at desc;
```
```hint
الأحدث أولًا يعني ترتيبًا تنازليًا: `desc`.
```
:::

:::exercise sql منتجات توشك على النفاد
اعرض `name` و`stock` للمنتجات التي كميتها بين 1 و15، من الأقل للأكثر.
```sql starter

```
```sql solution
select name, stock
from products
where stock between 1 and 15
order by stock;
```
:::
