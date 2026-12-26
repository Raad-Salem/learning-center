var e=`---
title: الحلقات
summary: تكرار الكود على عدد أو على قائمة، والخروج في الوقت المناسب.
minutes: 13
---
لكل عنصر في قائمة، استخدم \`for...of\`. هي الأوضح والأكثر استخدامًا:

\`\`\`js live
const cities = ['عمّان', 'إربد', 'العقبة'];

for (const city of cities) {
  console.log(\`توصيل إلى \${city}\`);
}
\`\`\`

إذا احتجت رقمًا يعدّ، فالحلقة الكلاسيكية ثلاثة أجزاء: بداية، وشرط استمرار، وخطوة:

\`\`\`js live
for (let i = 1; i <= 5; i++) {
  if (i === 4) break;       // اخرج من الحلقة
  if (i % 2 === 0) continue; // تجاوز هذه الدورة
  console.log(i);
}
\`\`\`

و\`while\` عندما لا تعرف عدد المرات مسبقًا:

\`\`\`js live
let balance = 100;
let months = 0;
while (balance < 150) {
  balance *= 1.1;
  months++;
}
console.log(\`نحتاج \${months} أشهر\`);
\`\`\`

:::warning الحلقة اللانهائية
إذا لم يصبح الشرط خاطئًا أبدًا، تتجمد الصفحة. هنا سنوقف كودك بعد 6 ثوانٍ، أما في موقعك فسيغلق الزائر التبويب. تأكد دائمًا أن شيئًا داخل الحلقة يقرّبها من النهاية.
:::

## نمط التجميع

متغير قبل الحلقة، وتحديث داخلها، واستخدام بعدها:

\`\`\`js live
const prices = [12, 30, 8];
let total = 0;
for (const price of prices) {
  total += price;
}
console.log(total);
\`\`\`

:::predict
\`\`\`js
let text = '';
for (let i = 3; i > 0; i--) {
  text += i;
}
console.log(text);
\`\`\`
\`\`\`text answer
321
\`\`\`
> \`text\` نص، فإضافة رقم إليه تلصقه في النهاية.
:::

:::exercise js أكبر سعر ومجموع الغالي
بحلقة واحدة على \`prices\` احسب:

1. \`max\`: أكبر سعر.
2. \`expensive\`: كم سعرًا أكبر من 40.

لا تستخدم \`Math.max\`، فالفكرة أن تبنيها بنفسك.
\`\`\`js starter
const prices = [25, 89, 12, 45, 62];
let max = prices[0];
let expensive = 0;

\`\`\`
\`\`\`js solution
const prices = [25, 89, 12, 45, 62];
let max = prices[0];
let expensive = 0;

for (const price of prices) {
  if (price > max) max = price;
  if (price > 40) expensive++;
}
\`\`\`
\`\`\`js check
test('أكبر سعر', () => equal(max, 89))
test('عدد الأسعار فوق 40', () => equal(expensive, 3))
test('استخدمت حلقة', () => /\\b(for|while)\\b/.test(source))
test('بدون \`Math.max\`', () => !source.includes('Math.max'))
\`\`\`
\`\`\`hint
داخل الحلقة سؤالان مستقلان: هل هذا السعر أكبر من \`max\` الحالي؟ وهل هو أكبر من 40؟
\`\`\`
:::
`;export{e as default};