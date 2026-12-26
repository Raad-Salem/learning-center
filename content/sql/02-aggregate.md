---
title: التجميع والإحصاء
summary: عدد ومجموع ومتوسط لكل مجموعة، بـ GROUP BY وHAVING.
minutes: 14
---
```sql live
select category,
       count(*) as products,
       round(avg(price), 2) as average_price,
       sum(stock) as total_stock
from products
group by category
order by average_price desc;
```

`group by category` تجمع الصفوف التي لها نفس القيمة، ثم تحسب الدوال لكل مجموعة. كل عمود في `select` يجب أن يكون في `group by` أو داخل دالة تجميع.

| الدالة | الناتج |
|---|---|
| `count(*)` | عدد الصفوف |
| `count(distinct city)` | عدد القيم المختلفة |
| `sum` `avg` `min` `max` | للأرقام |

## where أم having؟

- `where` تصفّي **الصفوف** قبل التجميع.
- `having` تصفّي **المجموعات** بعده.

```sql live
select city, count(*) as customers
from customers
where joined_at >= '2025-01-01'
group by city
having count(*) > 1;
```

ترتيب التنفيذ: `from` ثم `where` ثم `group by` ثم `having` ثم `select` ثم `order by` ثم `limit`. لهذا لا تستطيع استخدام اسم عمود محسوب داخل `where`.

:::quiz
تريد المدن التي فيها أكثر من 100 زبون. أين الشرط؟
- [ ] `where count(*) > 100`
- [x] `having count(*) > 100`
- [ ] `limit 100`
> العدد لا يُعرف إلا بعد التجميع.
:::

:::exercise sql حالات الطلبات
لكل `status` في `orders` اعرض عدد الطلبات باسم `total`، والأكثر أولًا، ثم حسب `status` أبجديًا عند التساوي.
```sql starter
select status
from orders;
```
```sql solution
select status, count(*) as total
from orders
group by status
order by total desc, status;
```
:::

:::exercise sql قيمة المخزون
لكل `category` احسب قيمة المخزون (السعر ضرب الكمية) باسم `value`. اعرض فقط الفئات التي قيمتها أكبر من 1400، والأعلى أولًا.
```sql starter

```
```sql solution
select category, sum(price * stock) as value
from products
group by category
having sum(price * stock) > 1400
order by value desc;
```
```hint
`having` لا تعرف الاسم `value`، فكرر الحساب فيها.
```
:::
