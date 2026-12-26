---
title: SQL
summary: أسئلة حقيقية على قاعدة بيانات متجر.
minutes: 35
---
## أول خطوة

:::exercise sql قائمة الأسعار
اعرض `name` و`price` لكل المنتجات.
```sql starter
select
```
```sql solution
select name, price from products;
```
:::

:::exercise sql عملاء عمّان
اعرض أسماء العملاء `name` الذين مدينتهم `عمّان`. جدول العملاء اسمه `customers`.
```sql starter
select name
from customers
```
```sql solution
select name from customers where city = 'عمّان';
```
```hint
الشرط يأتي بعد `from`، والنص بين علامتي `'`.
```
:::

## تمرّن

:::exercise sql نفد من المخزن
اعرض `name` و`category` للمنتجات التي كميتها `stock` أقل من 10، مرتبة من الأقل كمية إلى الأكثر.
```sql starter

```
```sql solution
select name, category from products where stock < 10 order by stock;
```
:::

:::exercise sql كم عميلًا في كل مدينة؟
اعرض `city` وعدد العملاء فيها باسم `customers_count`، مرتبة من الأكثر عملاء، ثم حسب اسم المدينة.
```sql starter
select city
from customers
```
```sql solution
select city, count(*) as customers_count
from customers
group by city
order by customers_count desc, city;
```
```hint
`count(*)` يعدّ الصفوف، و`group by city` يجعل العدّ لكل مدينة وحدها.
```
:::

:::exercise sql طلبات ليلى
اعرض `id` و`status` لكل طلبات العميلة `ليلى`، بربط الجدولين `orders` و`customers`، مرتبة حسب `id`.
```sql starter
select orders.id, orders.status
from orders

```
```sql solution
select orders.id, orders.status
from orders
join customers on customers.id = orders.customer_id
where customers.name = 'ليلى'
order by orders.id;
```
```hint
كل طلب يعرف صاحبه من `customer_id`. اربطه: `join customers on customers.id = orders.customer_id`.
```
:::

## أصعب قليلًا

:::exercise sql أفضل العملاء
كم دفع كل عميل؟ اعرض `name` ومجموع ما دفعه باسم `spent`، من الطلبات المدفوعة فقط (`paid`)، مرتبًا من الأكثر إلى الأقل.

سعر السطر الواحد في الطلب هو `price * quantity`.
```sql starter

```
```sql solution
select customers.name, sum(products.price * order_items.quantity) as spent
from customers
join orders on orders.customer_id = customers.id
join order_items on order_items.order_id = orders.id
join products on products.id = order_items.product_id
where orders.status = 'paid'
group by customers.name
order by spent desc;
```
```hint
تحتاج أربعة جداول: العملاء، ثم طلباتهم، ثم محتوى كل طلب، ثم أسعار المنتجات.
```
:::

:::exercise sql منتجات لم يطلبها أحد
اعرض `name` للمنتجات التي لم تظهر في أي طلب، مهما كانت حالته.
```sql starter

```
```sql solution
select products.name
from products
left join order_items on order_items.product_id = products.id
where order_items.product_id is null;
```
```hint
`left join` يُبقي المنتج حتى لو لم يجد له طلبًا، وتكون أعمدة الطلب عندها `null`.
```
:::
