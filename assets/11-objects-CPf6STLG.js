var e=`---
title: الكائنات
summary: تجميع بيانات مرتبطة تحت اسم واحد، والمرور على خصائصها.
minutes: 13
---
المصفوفة قائمة مرتبة، والكائن أشياء لها **أسماء**:

\`\`\`js live
const user = {
  name: 'ليلى',
  age: 28,
  address: { city: 'عمّان' },
  greet() {
    return \`أنا \${this.name}\`;
  },
};

console.log(user.name, user.address.city);
console.log(user.greet());

user.age = 29;             // تعديل
user.email = 'l@mail.com'; // إضافة
delete user.address;       // حذف
console.log(user);

const field = 'email';
console.log(user[field]);  // الاسم داخل متغير
\`\`\`

\`user.field\` تبحث عن خاصية اسمها حرفيًا "field". أما \`user[field]\` فتستخدم قيمة المتغير.

\`this\` داخل دالة الكائن تعني الكائن الذي استدعاها. الدالة السهمية ليس لها \`this\` خاص بها، فلا تستخدمها هنا.

## المرور على الخصائص

\`\`\`js live
const stock = { router: 14, cable: 200, switch: 30 };

console.log(Object.keys(stock));
console.log(Object.values(stock));

for (const [name, amount] of Object.entries(stock)) {
  console.log(\`\${name}: \${amount}\`);
}
\`\`\`

## نسخ ودمج

\`\`\`js live
const defaults = { theme: 'light', size: 'md' };
const chosen = { size: 'lg' };

console.log({ ...defaults, ...chosen }); // الأخير يغلب
\`\`\`

النسخ بـ \`...\` سطحي: الكائنات الداخلية تبقى مشتركة. للنسخ الكامل استخدم \`structuredClone(obj)\`.

:::predict
\`\`\`js
const a = { n: 1 };
const b = { n: 1 };
const c = a;
console.log(a === b);
console.log(a === c);
\`\`\`
\`\`\`text answer
false
true
\`\`\`
> المقارنة للكائنات تسأل: هل هما نفس الكائن في الذاكرة؟ لا: هل محتواهما متشابه؟
:::

:::exercise js عدّ الأصوات
\`votes\` قائمة أسماء. اكتب دالة \`countVotes(list)\` تعيد كائنًا فيه عدد مرات كل اسم:

\`countVotes(['أ', 'ب', 'أ'])\` تعيد \`{ أ: 2, ب: 1 }\`.
\`\`\`js starter
const votes = ['React', 'Vue', 'React', 'Svelte', 'React', 'Vue'];

function countVotes(list) {

}

console.log(countVotes(votes));
\`\`\`
\`\`\`js solution
const votes = ['React', 'Vue', 'React', 'Svelte', 'React', 'Vue'];

function countVotes(list) {
  const result = {};
  for (const name of list) {
    result[name] = (result[name] ?? 0) + 1;
  }
  return result;
}

console.log(countVotes(votes));
\`\`\`
\`\`\`js check
test('مثال الأصوات', () => equal(countVotes(votes), { React: 3, Vue: 2, Svelte: 1 }))
test('قائمة أخرى', () => equal(countVotes(['a', 'b', 'a']), { a: 2, b: 1 }))
test('قائمة فارغة تعيد كائنًا فارغًا', () => equal(countVotes([]), {}))
\`\`\`
\`\`\`hint
أول مرة ترى الاسم تكون \`result[name]\` غير موجودة. \`(result[name] ?? 0) + 1\` تعالج الحالتين.
\`\`\`
:::
`;export{e as default};