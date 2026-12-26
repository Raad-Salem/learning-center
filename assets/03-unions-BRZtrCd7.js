var e=`---
title: الاتحادات والتضييق
summary: قيمة قد تكون أكثر من نوع، وكيف يفهم المترجم شروطك.
minutes: 16
---
\`|\` تعني "أو". ومن أقوى استخداماتها قيم محددة بالاسم:

\`\`\`ts live
type Status = 'pending' | 'paid' | 'cancelled';

function label(status: Status): string {
  switch (status) {
    case 'pending': return 'بانتظار الدفع';
    case 'paid': return 'مدفوع';
    case 'cancelled': return 'ملغى';
  }
}

console.log(label('paid'));
// label('payed'); // خطأ إملائي يكشفه المترجم
\`\`\`

## التضييق

داخل الشرط يعرف المترجم أن النوع أصبح أدق:

\`\`\`ts live
function format(value: string | number | null): string {
  if (value === null) return 'لا يوجد';
  if (typeof value === 'number') return value.toFixed(2);
  return value.trim(); // هنا string بالتأكيد
}

console.log(format(3), format('  نص '), format(null));
\`\`\`

## الاتحاد المميّز

أهم نمط في هذا الدرس. كل حالة لها علامة، وبيانات تخصها:

\`\`\`ts live
type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; items: string[] };

function show(state: State): string {
  if (state.status === 'loading') return 'نحمّل…';
  if (state.status === 'error') return \`خطأ: \${state.message}\`;
  return state.items.join('، ');
}

console.log(show({ status: 'ready', items: ['راوتر', 'كابل'] }));
\`\`\`

لا يمكن أن تكون في \`loading\` ومعك \`items\`. الحالات المستحيلة لا تُكتب أصلًا.

:::quiz
لماذا يرفض المترجم \`state.message\` قبل الشرط؟
- [ ] لأن \`message\` اختيارية
- [x] لأنها موجودة في حالة واحدة فقط من الاتحاد
- [ ] لأن الاسم محجوز
> قبل التضييق تستطيع استخدام ما هو مشترك بين كل الحالات فقط، وهو \`status\`.
:::

:::exercise ts طرق الدفع
1. عرّف \`Payment\` كاتحاد مميّز بالخاصية \`method\`:
   - \`'cash'\` بلا بيانات أخرى
   - \`'card'\` معها \`last4\` نص
   - \`'wallet'\` معها \`phone\` نص
2. اكتب \`describe(payment)\`: تعيد \`نقدًا\`، أو \`بطاقة 1234\`، أو \`محفظة 0790000000\`.
\`\`\`ts starter
type Payment = { method: string };

function describe(payment: Payment): string {
  return '';
}
\`\`\`
\`\`\`ts solution
type Payment =
  | { method: 'cash' }
  | { method: 'card'; last4: string }
  | { method: 'wallet'; phone: string };

function describe(payment: Payment): string {
  switch (payment.method) {
    case 'cash': return 'نقدًا';
    case 'card': return \`بطاقة \${payment.last4}\`;
    case 'wallet': return \`محفظة \${payment.phone}\`;
  }
}
\`\`\`
\`\`\`js check
//+ نقدًا بلا بيانات :: const p1: Payment = { method: 'cash' };
//- البطاقة تحتاج last4 :: const p2: Payment = { method: 'card' };
//- طريقة غير معروفة مرفوضة :: const p3: Payment = { method: 'crypto' };
test('كل الحالات', () => equal([describe({ method: 'cash' }), describe({ method: 'card', last4: '1234' }), describe({ method: 'wallet', phone: '0790000000' })], ['نقدًا', 'بطاقة 1234', 'محفظة 0790000000']))
\`\`\`
:::

:::project
النمط نفسه في \`TanStack Query\`: عندما تفحص \`isPending\` ثم \`isError\`، يعرف المترجم أن \`data\` موجودة بعدهما.
:::
`;export{e as default};