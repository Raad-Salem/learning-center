var e=`---
title: Supabase وحماية الصفوف
summary: كيف يصل تطبيقك إلى القاعدة، ولماذا RLS ليست اختيارية.
minutes: 16
---
Supabase يعطيك PostgreSQL ومعه تسجيل دخول وتخزين ملفات وAPI جاهز:

\`\`\`ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);

const { data, error } = await supabase
  .from('orders')
  .select('id, status, customers(name)')
  .eq('status', 'paid')
  .order('created_at', { ascending: false })
  .limit(20);

if (error) throw error;
\`\`\`

\`customers(name)\` هي \`join\` تعرفها من المفتاح الأجنبي. و\`supabase-js\` لا ترمي خطأ، بل تعيده في \`error\`، فافحصه دائمًا.

## من يمنع المستخدم من قراءة كل شيء؟

المفتاح العام (publishable أو anon) موجود في كود المتصفح، ويستطيع أي زائر نسخه وإرسال استعلاماته. الحماية هي **Row Level Security**: سياسة في القاعدة تحدد الصفوف المسموحة لكل مستخدم.

\`\`\`sql
alter table orders enable row level security;

create policy "المستخدم يرى طلباته"
on orders for select
to authenticated
using (user_id = (select auth.uid()));

create policy "المستخدم ينشئ طلبًا لنفسه"
on orders for insert
to authenticated
with check (user_id = (select auth.uid()));
\`\`\`

- \`using\`: أي صفوف موجودة يراها أو يعدّلها.
- \`with check\`: أي صفوف جديدة يُسمح بكتابتها.
- بعد التفعيل وبلا سياسات، لا يصل المفتاح العام لأي صف.

:::warning مفتاح service_role
يتجاوز كل السياسات. مكانه الخادم أو Edge Function فقط. إذا وصل إلى كود المتصفح أو GitHub، فبدّله فورًا.
:::

جرّب السياسات هنا. نحاكي مستخدمًا بمتغير في الجلسة بدل \`auth.uid()\`:

\`\`\`sql live
create role visitor;
grant usage on schema public to visitor;
grant select on orders to visitor;

alter table orders enable row level security;
create policy mine on orders for select to visitor
using (customer_id = current_setting('app.user_id')::int);

begin;
set local role visitor;
set local app.user_id = '1';
select id, customer_id, status from orders;
commit;

drop policy mine on orders;
revoke all on orders from visitor;
revoke all on schema public from visitor;
drop role visitor;
\`\`\`

الاستعلام بلا \`where\`، ومع ذلك رجعت طلبات الزبون 1 فقط.

:::quiz
أخفيت زر "كل الطلبات" عن المستخدم العادي في React، وRLS غير مفعّلة. هل البيانات محمية؟
- [ ] نعم
- [x] لا، يستطيع إرسال الطلب بنفسه بالمفتاح العام
- [ ] نعم، إذا كان الموقع على https
> الواجهة لا تحمي بيانات. القرار في القاعدة أو الخادم.
:::

:::quiz
سياسة \`insert\` بلا \`with check (user_id = auth.uid())\`. ما الخطر؟
- [ ] بطء
- [x] مستخدم ينشئ طلبًا باسم مستخدم آخر
- [ ] لا خطر
> \`with check\` هي التي تفحص محتوى الصف الجديد.
:::
`;export{e as default};