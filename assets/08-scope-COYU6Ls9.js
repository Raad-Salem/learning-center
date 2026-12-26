var e=`---
title: النطاق والإغلاق
summary: أين يعيش المتغير، وكيف تتذكر الدالة ما حولها.
minutes: 14
---
المتغير المعرّف بـ \`let\` أو \`const\` يعيش داخل أقرب \`{ }\` فقط:

\`\`\`js live
const shop = 'شبكتي';

if (true) {
  const discount = 10;
  console.log(shop, discount); // الداخل يرى الخارج
}

console.log(typeof discount);   // الخارج لا يرى الداخل
\`\`\`

هذا مفيد: لا تتعارض أسماء دالة مع أسماء دالة أخرى.

## الإغلاق closure

الدالة تتذكر المتغيرات التي كانت حولها عند إنشائها، حتى بعد أن تنتهي الدالة الخارجية:

\`\`\`js live
function makeCounter() {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}

const visits = makeCounter();
const clicks = makeCounter();
console.log(visits(), visits(), visits());
console.log(clicks()); // عدّاد مستقل
\`\`\`

لا يستطيع أحد تغيير \`count\` من الخارج. هي بيانات خاصة بالدالة.

:::project
الإغلاق سبب أشهر حيرة في React: دالة داخل \`useEffect\` أو \`setTimeout\` تتذكر قيمة الـ state **وقت الرسم الذي أنشأها**، لا القيمة الأحدث. اسمها stale closure، وستفهمها فورًا لأنك تعرف هذا الدرس.
:::

:::predict
\`\`\`js
let x = 1;
function show() {
  let x = 2;
  if (true) {
    let x = 3;
  }
  console.log(x);
}
show();
console.log(x);
\`\`\`
\`\`\`text answer
2
1
\`\`\`
> كل \`let\` داخل \`{ }\` مختلفة تصنع متغيرًا جديدًا. \`show\` ترى أقرب واحد إليها.
:::

:::exercise js محفظة خاصة
اكتب \`createWallet(start)\` تعيد كائنًا فيه ثلاث دوال:

- \`deposit(amount)\` تضيف إلى الرصيد.
- \`spend(amount)\` تخصم وتعيد \`true\`، أو تعيد \`false\` بلا تغيير إذا لم يكفِ الرصيد.
- \`balance()\` تعيد الرصيد.

يجب ألا يظهر الرصيد كخاصية في الكائن.
\`\`\`js starter
function createWallet(start) {

}
\`\`\`
\`\`\`js solution
function createWallet(start) {
  let money = start;
  return {
    deposit(amount) {
      money += amount;
    },
    spend(amount) {
      if (amount > money) return false;
      money -= amount;
      return true;
    },
    balance() {
      return money;
    },
  };
}
\`\`\`
\`\`\`js check
test('الرصيد الابتدائي', () => equal(createWallet(50).balance(), 50))
test('الإيداع', () => { const w = createWallet(10); w.deposit(15); return equal(w.balance(), 25) })
test('صرف ناجح يعيد true', () => { const w = createWallet(10); return w.spend(4) === true && equal(w.balance(), 6) })
test('صرف أكثر من الرصيد يعيد false', () => { const w = createWallet(10); return w.spend(11) === false && equal(w.balance(), 10) })
test('محفظتان مستقلتان', () => { const a = createWallet(1), b = createWallet(5); a.deposit(9); return equal([a.balance(), b.balance()], [10, 5]) })
test('الرصيد مخفي', () => Object.values(createWallet(7)).every(v => typeof v === 'function'))
\`\`\`
\`\`\`hint
عرّف \`let money = start;\` داخل الدالة، ثم أعد كائنًا دواله تستخدم \`money\`.
\`\`\`
:::
`;export{e as default};