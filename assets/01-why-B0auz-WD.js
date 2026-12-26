var e=`---
title: لماذا TypeScript؟
summary: أنواع تكشف الخطأ وأنت تكتب، بدل أن يكتشفه المستخدم.
minutes: 11
---
TypeScript هي JavaScript مع **أنواع**. تكتب نوع القيمة، فيراجعك المترجم (compiler) قبل التشغيل. وعند البناء تُحذف الأنواع كلها، فالمتصفح يشغّل JavaScript عادية.

\`\`\`js
// JavaScript: يعمل، ثم ينهار عند المستخدم
function total(order) {
  return order.price * order.qty; // الخاصية اسمها quantity
}
\`\`\`

في JavaScript الناتج \`NaN\` بصمت. في TypeScript يظهر خط أحمر فورًا: \`Property 'qty' does not exist\`.

\`\`\`ts live
function total(price: number, quantity: number): number {
  return price * quantity;
}

console.log(total(45, 2));

let city = 'عمّان';   // استنتج النوع string وحده
// city = 5;          // احذف // من أول السطر وشغّل
\`\`\`

- \`price: number\` نوع المعامل. **اكتبه دائمًا.**
- \`: number\` بعد القوس نوع الناتج. مفيد، ويمكن استنتاجه.
- المتغيرات العادية يُستنتج نوعها من قيمتها، فلا تكرره.

المحرر هنا يشغّل مترجم TypeScript الحقيقي في متصفحك، بالوضع الصارم \`strict\` كما في المشاريع الجديدة.

:::quiz
هل تحمي TypeScript من بيانات خاطئة وصلت من API أثناء التشغيل؟
- [ ] نعم، ترفضها تلقائيًا
- [x] لا، الأنواع تُحذف عند البناء
- [ ] فقط في وضع \`strict\`
> النوع وعد منك للمترجم، لا فحص وقت التشغيل. لفحص البيانات القادمة من الخارج تستخدم مكتبة مثل \`zod\`.
:::

:::exercise ts أول دالة بأنواع
اكتب \`greet(name, times)\`:

- \`name\` نص، و\`times\` رقم.
- تعيد نصًا فيه \`أهلًا ليلى! \` مكررة \`times\` مرة. الدالة \`repeat\` تساعدك: \`'أ'.repeat(3)\`.
\`\`\`ts starter
function greet(name, times) {
  return '';
}
\`\`\`
\`\`\`ts solution
function greet(name: string, times: number): string {
  return \`أهلًا \${name}! \`.repeat(times);
}
\`\`\`
\`\`\`js check
//+ تقبل نصًا ورقمًا :: const a: string = greet('ليلى', 2);
//- ترفض رقمًا مكان الاسم :: greet(5, 2);
//- ترفض نصًا مكان العدد :: greet('ليلى', '2');
test('الناتج صحيح', () => equal(greet('ليلى', 2).trim(), 'أهلًا ليلى! أهلًا ليلى!'))
\`\`\`
:::
`;export{e as default};