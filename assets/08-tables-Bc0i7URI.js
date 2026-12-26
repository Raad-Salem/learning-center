var e=`---
title: الجداول
summary: عرض بيانات لها صفوف وأعمدة، وربط كل خلية بعنوانها.
minutes: 11
---
الجدول للبيانات التي تُقرأ بالصف والعمود معًا، مثل الأسعار والجداول الزمنية. لا تستخدمه لترتيب شكل الصفحة، فهذه وظيفة CSS.

\`\`\`html live
<table>
  <caption>أسعار الاشتراك الشهري</caption>
  <thead>
    <tr>
      <th scope="col">الباقة</th>
      <th scope="col">السرعة</th>
      <th scope="col">السعر</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">أساسية</th>
      <td>100 Mbps</td>
      <td>20</td>
    </tr>
    <tr>
      <th scope="row">عائلية</th>
      <td>300 Mbps</td>
      <td>30</td>
    </tr>
  </tbody>
</table>
<style>
  table { border-collapse: collapse; }
  th, td { border: 1px solid #aaa; padding: 8px 14px; }
</style>
\`\`\`

- \`<caption>\` عنوان الجدول.
- \`<thead>\` و\`<tbody>\` و\`<tfoot>\` تقسم الصفوف حسب وظيفتها.
- \`<th>\` خلية عنوان، و\`scope\` يحدد هل هي عنوان عمود \`col\` أم صف \`row\`.
- \`colspan="2"\` تمد الخلية على عمودين، و\`rowspan="2"\` على صفين.

:::fill
أكمل خلية تمتد على ثلاثة أعمدة في صف المجموع.
\`\`\`html
<tfoot>
  <tr>
    <th [[scope]]="row">المجموع</th>
    <td [[colspan]]="3">50 دينارًا</td>
  </tr>
</tfoot>
\`\`\`
> \`scope\` يربط العنوان بصفه، و\`colspan\` يحدد عدد الأعمدة التي تغطيها الخلية.
:::

:::exercise html جدول دوام
اكتب جدولًا:

- عنوانه (\`<caption>\`) "أوقات الدوام".
- أعمدته: اليوم، من، إلى.
- فيه صفان على الأقل، وأول خلية في كل صف هي اسم اليوم كعنوان صف.
\`\`\`html starter
<table>
</table>
\`\`\`
\`\`\`html solution
<table>
  <caption>أوقات الدوام</caption>
  <thead>
    <tr>
      <th scope="col">اليوم</th>
      <th scope="col">من</th>
      <th scope="col">إلى</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">الأحد</th>
      <td>9:00</td>
      <td>17:00</td>
    </tr>
    <tr>
      <th scope="row">الاثنين</th>
      <td>9:00</td>
      <td>17:00</td>
    </tr>
  </tbody>
</table>
\`\`\`
\`\`\`js check
test('عنوان الجدول', () => equal(text('table caption'), 'أوقات الدوام'))
test('ثلاثة عناوين أعمدة مع \`scope="col"\`', () => equal($$('thead th[scope=col]').map(t => text(t)), ['اليوم', 'من', 'إلى']))
test('صفان على الأقل في \`<tbody>\`', () => $$('tbody tr').length >= 2)
test('كل صف يبدأ بعنوان \`scope="row"\`', () => $$('tbody tr').length > 0 && $$('tbody tr').every(r => r.children[0]?.matches('th[scope=row]')))
test('كل صف فيه ثلاث خلايا', () => $$('tbody tr').length > 0 && $$('tbody tr').every(r => r.children.length === 3))
\`\`\`
\`\`\`hint
المتصفح يضيف \`<tbody>\` إذا نسيته، لكن \`<thead>\` عليك أنت.
\`\`\`
:::
`;export{e as default};