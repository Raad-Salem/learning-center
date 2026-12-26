var e=`---
title: الدوال
summary: تغليف خطوات تحت اسم واحد، بمدخلات وناتج.
minutes: 16
---
الدالة وصفة: تعطيها مدخلات، فتعيد ناتجًا.

\`\`\`js live
function addTax(price, rate = 0.16) {
  return price * (1 + rate);
}

console.log(addTax(100));
console.log(addTax(100, 0.04));
\`\`\`

- \`price\` و\`rate\` **معاملات**، و\`100\` **قيمة** تمررها.
- \`rate = 0.16\` قيمة افتراضية إذا لم تمرر شيئًا.
- \`return\` يعيد الناتج **وينهي الدالة فورًا**. بدونه تعيد \`undefined\`.

## الدالة السهمية

نفس الفكرة بكتابة أقصر، وهي المنتشرة في React:

\`\`\`js live
const addTax = (price) => {
  return price * 1.16;
};

// سطر واحد؟ احذف الأقواس وreturn
const double = (n) => n * 2;

console.log(addTax(50), double(21));
\`\`\`

## return ليست console.log

\`console.log\` تعرض للمبرمج. \`return\` تعطي القيمة لبقية الكود. الدالة المفيدة **تعيد**، ومن استدعاها يقرر ماذا يفعل بالناتج.

## الدالة قيمة أيضًا

يمكنك تمرير دالة إلى دالة أخرى. اسمها حينها callback:

\`\`\`js live
const repeat = (times, action) => {
  for (let i = 1; i <= times; i++) action(i);
};

repeat(3, (n) => console.log(\`المحاولة \${n}\`));
\`\`\`

لاحظ الفرق: \`action\` هي الدالة نفسها، و\`action()\` تشغيلها.

:::predict
\`\`\`js
const check = (n) => {
  if (n > 10) return 'كبير';
  return 'صغير';
};
console.log(check(11));
console.log(check(10));
\`\`\`
\`\`\`text answer
كبير
صغير
\`\`\`
> بعد أول \`return\` لا يُنفّذ ما بعده، فلا حاجة إلى \`else\`.
:::

:::exercise js دالة الخصم
اكتب دالة \`finalPrice(price, percent)\`:

- تعيد السعر بعد خصم النسبة: \`finalPrice(200, 10)\` تساوي \`180\`.
- إذا لم تُمرر النسبة، فلا خصم.
- إذا كانت النسبة أقل من 0 أو أكبر من 100، تعيد السعر كما هو.
\`\`\`js starter
function finalPrice(price, percent) {

}
\`\`\`
\`\`\`js solution
function finalPrice(price, percent = 0) {
  if (percent < 0 || percent > 100) return price;
  return price - (price * percent) / 100;
}
\`\`\`
\`\`\`js check
test('خصم 10% من 200', () => equal(finalPrice(200, 10), 180))
test('خصم 25% من 80', () => equal(finalPrice(80, 25), 60))
test('بدون نسبة', () => equal(finalPrice(50), 50))
test('نسبة سالبة', () => equal(finalPrice(50, -5), 50))
test('نسبة فوق 100', () => equal(finalPrice(50, 150), 50))
test('خصم 100%', () => equal(finalPrice(50, 100), 0))
\`\`\`
\`\`\`hint
عالج الحالات الخاطئة أولًا بـ \`return\` مبكر، ثم اكتب الحساب.
\`\`\`
:::
`;export{e as default};