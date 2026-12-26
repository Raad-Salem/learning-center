var e=`---
title: تصميم الجداول
summary: الأنواع والمفاتيح والقيود، حتى ترفض القاعدة البيانات الخاطئة.
minutes: 16
---
\`\`\`sql live
create table reviews (
  id          bigint generated always as identity primary key,
  product_id  int not null references products(id) on delete cascade,
  customer_id int not null references customers(id),
  rating      int not null check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz not null default now(),
  unique (product_id, customer_id)
);

insert into reviews (product_id, customer_id, rating, comment)
values (1, 1, 5, 'ممتاز')
returning id, rating, comment;
\`\`\`

جرّب \`rating\` بقيمة 9، أو \`product_id\` غير موجود. القاعدة ترفض مهما كان الكود الذي يكتب إليها.

| القيد | يضمن |
|---|---|
| \`primary key\` | رقم مميّز لكل صف |
| \`not null\` | القيمة موجودة |
| \`unique\` | بلا تكرار |
| \`references\` | الصف المشار إليه موجود |
| \`check\` | شرط من عندك |

## الأنواع

- \`text\` للنصوص، و\`numeric(10,2)\` للنقود. لا تستخدم \`float\` للنقود.
- \`timestamptz\` للوقت، لأنه يعرف المنطقة الزمنية.
- \`uuid\` أو \`bigint identity\` للمفاتيح.
- \`jsonb\` لبيانات شكلها يتغير فعلًا، لا هربًا من التصميم.

## العلاقات

- **واحد لكثير**: الزبون له طلبات. المفتاح في جدول الكثير: \`orders.customer_id\`.
- **كثير لكثير**: الطلب فيه منتجات، والمنتج في طلبات. تحتاج جدولًا بينهما: \`order_items\`.

كل معلومة في مكان واحد. إذا اضطررت لتحديث نفس القيمة في مكانين، ففي التصميم مشكلة.

:::quiz
لماذا يحتاج \`order_items\` إلى سعر خاص به في متجر حقيقي؟
- [ ] لتسريع القراءة
- [x] لأن سعر المنتج يتغير، والطلب القديم يجب أن يحتفظ بسعره وقت الشراء
- [ ] ليس له فائدة
> ليست نسخة مكررة، بل حقيقة مختلفة: السعر **عند البيع**.
:::

:::exercise sql جدول العناوين
أنشئ الجدول \`addresses\`:

- \`id\` رقم \`int\` ومفتاح أساسي.
- \`customer_id\` رقم \`int\` مطلوب، يشير إلى \`customers\`، وتُحذف عناوينه عند حذف الزبون.
- \`street\` نص مطلوب.
- \`kind\` نص مطلوب، لا يقبل إلا \`home\` أو \`work\`، وقيمته الافتراضية \`home\`.
- للزبون عنوان واحد فقط من كل نوع.

لا تُدخل أي بيانات.
\`\`\`sql starter
create table addresses (

);
\`\`\`
\`\`\`sql solution
create table addresses (
  id int primary key,
  customer_id int not null references customers(id) on delete cascade,
  street text not null,
  kind text not null default 'home' check (kind in ('home', 'work')),
  unique (customer_id, kind)
);
\`\`\`
\`\`\`sql check
insert into addresses (id, customer_id, street) values (1, 5, 'شارع الجامعة');
insert into addresses (id, customer_id, street, kind) values (2, 5, 'شارع المدينة', 'work'), (3, 6, 'شارع البتراء', 'home');
do $$ begin insert into addresses values (4, 5, 'مكرر', 'home'); insert into addresses values (90, 90, 'x', 'home'); exception when unique_violation then insert into addresses values (10, 1, 'unique ok', 'home'); end $$;
do $$ begin insert into addresses values (5, 2, 'نوع', 'other'); exception when check_violation then insert into addresses values (11, 2, 'check ok', 'home'); end $$;
do $$ begin insert into addresses values (6, 99, 'زبون', 'home'); exception when foreign_key_violation then insert into addresses values (12, 3, 'fk ok', 'home'); end $$;
do $$ begin insert into addresses (id, customer_id, street) values (7, 4, null); exception when not_null_violation then insert into addresses values (13, 4, 'not null ok', 'home'); end $$;
delete from customers where id = 5;
select id, customer_id, street, kind from addresses order by id;
\`\`\`
\`\`\`hint
القيد على عمودين معًا يُكتب في سطر مستقل: \`unique (customer_id, kind)\`.
\`\`\`
:::
`;export{e as default};