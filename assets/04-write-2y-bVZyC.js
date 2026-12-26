var e=`---
title: الإضافة والتعديل والحذف
summary: INSERT وUPDATE وDELETE، والمعاملات التي تنجح كلها أو تفشل كلها.
minutes: 14
---
\`\`\`sql live
insert into products (id, name, category, price, stock)
values (7, 'Access Point', 'network', 75, 10)
returning id, name;

update products set price = price * 0.9
where category = 'network'
returning name, price;

delete from products where stock = 0
returning name;
\`\`\`

\`returning\` تعيد الصفوف التي تأثرت، بلا استعلام ثانٍ.

:::warning update بلا where
\`update products set price = 0;\` تغيّر كل الجدول، ولا تسألك. اكتب \`where\` أولًا، أو جرّب نفس الشرط بـ \`select\` قبلها.
:::

## إضافة أو تحديث

\`\`\`sql live
insert into order_items (order_id, product_id, quantity)
values (101, 1, 5)
on conflict (order_id, product_id)
do update set quantity = excluded.quantity
returning *;
\`\`\`

\`excluded\` هو الصف الذي حاولت إضافته.

## المعاملة

بيع منتج يعني خطوتين: إضافة بند، وإنقاص المخزون. لو نجحت الأولى وفشلت الثانية فسدت البيانات:

\`\`\`sql
begin;
insert into order_items values (105, 3, 2);
update products set stock = stock - 2 where id = 3;
commit; -- أو rollback لإلغاء كل شيء
\`\`\`

:::quiz
انقطعت الكهرباء بعد \`update\` وقبل \`commit\`. ماذا يبقى في القاعدة؟
- [ ] التعديل محفوظ
- [x] لا شيء من المعاملة، كأنها لم تبدأ
- [ ] نصف التعديل
> هذا معنى أن المعاملة ذرّية (atomic).
:::

:::exercise sql تجهيز طلب
نفّذ بالترتيب داخل معاملة واحدة:

1. الطلب \`105\` تصبح حالته \`paid\`.
2. أنقص مخزون المنتج \`1\` بمقدار 1.
3. احذف الطلب الملغى \`103\` مع بنوده. البنود أولًا، لأنها تشير إلى الطلب.
\`\`\`sql starter
begin;

commit;
\`\`\`
\`\`\`sql solution
begin;
update orders set status = 'paid' where id = 105;
update products set stock = stock - 1 where id = 1;
delete from order_items where order_id = 103;
delete from orders where id = 103;
commit;
\`\`\`
\`\`\`sql check
select (select json_agg(o order by o.id) from orders o) as orders, (select stock from products where id = 1) as stock, (select count(*) from order_items) as items, (select sum(stock) from products) as all_stock;
\`\`\`
:::
`;export{e as default};