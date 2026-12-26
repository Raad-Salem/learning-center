var e=`---
title: الفهارس والسرعة
summary: لماذا يبطئ استعلام مع نمو البيانات، وكيف تعرف السبب.
minutes: 13
---
بلا فهرس، البحث عن طلبات زبون يعني قراءة الجدول كله. الفهرس مثل فهرس الكتاب: يوصلك للصفحة مباشرة.

\`\`\`sql live
create table logs as
select n as id, (n % 5000) as customer_id, 'حدث' as note
from generate_series(1, 50000) n;
analyze logs;

explain select * from logs where customer_id = 42;

create index logs_customer_idx on logs (customer_id);

explain select * from logs where customer_id = 42;
\`\`\`

في الخطة الأولى \`Seq Scan\`: قراءة كل الصفوف. وبعد الفهرس يظهر استخدام \`logs_customer_idx\`، والتكلفة \`cost\` أقل بكثير.

## ماذا تفهرس؟

- أعمدة \`where\` و\`join\` المتكررة. خصوصًا المفاتيح الأجنبية، لأن PostgreSQL **لا يفهرسها وحده**.
- أعمدة \`order by\` مع \`limit\`.

كل فهرس يبطئ الكتابة ويأخذ مساحة، فلا تفهرس كل شيء.

الفهرس على عمودين \`(customer_id, created_at)\` يفيد البحث بالأول، أو بالاثنين معًا، ولا يفيد عادة البحث بالثاني وحده.

## مشكلة N+1

تجلب 50 طلبًا، ثم ترسل استعلامًا لكل طلب لتعرف زبونه: 51 استعلامًا. الحل \`join\` واحدة. هذه أكثر مشكلة بطء شيوعًا في التطبيقات.

:::quiz
\`where lower(email) = 'a@b.com'\` بطيئة رغم الفهرس على \`email\`. لماذا؟
- [ ] الفهارس لا تعمل مع النصوص
- [x] الفهرس على \`email\` لا على \`lower(email)\`
- [ ] ينقص \`limit\`
> أنشئ فهرسًا على التعبير نفسه: \`create index on users (lower(email))\`.
:::

:::exercise sql فهرس لصفحة طلباتي
صفحة "طلباتي" تشغّل:

\`select * from orders where customer_id = ? order by created_at desc\`

أنشئ فهرسًا اسمه \`orders_customer_created_idx\` يخدم الشرط والترتيب معًا.
\`\`\`sql starter

\`\`\`
\`\`\`sql solution
create index orders_customer_created_idx on orders (customer_id, created_at desc);
\`\`\`
\`\`\`sql check
select indexname, array(select a.attname::text from pg_index i join pg_class c on c.oid = i.indexrelid join unnest(i.indkey) with ordinality k(n, o) on true join pg_attribute a on a.attrelid = i.indrelid and a.attnum = k.n where c.relname = indexname order by o) as columns from pg_indexes where tablename = 'orders' and indexname = 'orders_customer_created_idx';
\`\`\`
\`\`\`hint
عمود المساواة أولًا، ثم عمود الترتيب.
\`\`\`
:::
`;export{e as default};