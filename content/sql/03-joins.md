---
title: ربط الجداول
summary: JOIN بأنواعها، والسؤال الذي يحدد أيها تحتاج.
minutes: 17
---
الطلب يحفظ `customer_id` لا اسم الزبون، حتى لا يتكرر الاسم في ألف طلب. `join` تعيد جمعهما:

```sql live
select o.id, c.name, o.status
from orders as o
join customers as c on c.id = o.customer_id
order by o.id;
```

- `join` (أو `inner join`): الصفوف التي لها مقابل في الجدولين فقط.
- `left join`: كل صفوف الجدول الأول، ومن لا مقابل له يحصل على `null`.

```sql live
select c.name, count(o.id) as orders
from customers c
left join orders o on o.customer_id = c.id
group by c.id, c.name
order by orders desc, c.name;
```

جرّب استبدال `left join` بـ `join`: من لا طلبات لهم يختفون. وانتبه أننا كتبنا `count(o.id)` لا `count(*)`، لأن الثانية تعدّ صف الـ `null` كطلب واحد.

## أكثر من جدولين

```sql live
select o.id, sum(i.quantity * p.price) as total
from orders o
join order_items i on i.order_id = o.id
join products p on p.id = i.product_id
group by o.id
order by o.id;
```

:::quiz
تريد قائمة كل المنتجات مع عدد مرات بيعها، حتى التي لم تُبع. ما الربط؟
- [ ] `products join order_items`
- [x] `products left join order_items`
- [ ] `order_items left join products`
> الجدول الذي تريد كل صفوفه يكون على اليسار.
:::

:::exercise sql زبائن بلا طلبات
اعرض `name` للزبائن الذين لم يطلبوا أبدًا، مرتبين أبجديًا.
```sql starter
select c.name
from customers c;
```
```sql solution
select c.name
from customers c
left join orders o on o.customer_id = c.id
where o.id is null
order by c.name;
```
```hint
بعد `left join`، من لا طلب له تكون `o.id` عنده `null`.
```
:::

:::exercise sql إنفاق كل زبون
للطلبات المدفوعة (`paid`) فقط، اعرض `name` ومجموع الإنفاق باسم `spent`، والأعلى أولًا.
```sql starter

```
```sql solution
select c.name, sum(i.quantity * p.price) as spent
from customers c
join orders o on o.customer_id = c.id
join order_items i on i.order_id = o.id
join products p on p.id = i.product_id
where o.status = 'paid'
group by c.id, c.name
order by spent desc;
```
```hint
الطريق: `customers` ثم `orders` ثم `order_items` ثم `products`.
```
:::
