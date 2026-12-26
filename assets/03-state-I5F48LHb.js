var e=`---
title: الحالة useState
summary: ذاكرة المكوّن، ولماذا تغيير متغير عادي لا يغيّر الشاشة.
minutes: 16
---
\`\`\`react live
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      ضغطت {count} مرة
    </button>
  );
}
\`\`\`

\`useState(0)\` تعيد القيمة الحالية ودالة لتغييرها. عند استدعاء \`setCount\` يشغّل React المكوّن من جديد بالقيمة الجديدة ويحدّث ما تغيّر فقط.

متغير عادي \`let count = 0\` لا يصلح لسببين: يعود إلى صفر مع كل رسم، وتغييره لا يطلب رسمًا.

## القيمة لا تتغير فورًا

\`\`\`react live
import { useState } from 'react';

export default function App() {
  const [n, setN] = useState(0);
  const addThree = () => {
    setN(n + 1); setN(n + 1); setN(n + 1);          // تضيف 1 فقط
  };
  const addThreeRight = () => {
    setN((x) => x + 1); setN((x) => x + 1); setN((x) => x + 1); // تضيف 3
  };
  return (
    <>
      <p>{n}</p>
      <button onClick={addThree}>+3؟</button> <button onClick={addThreeRight}>+3 صحيحة</button>
    </>
  );
}
\`\`\`

\`n\` ثابتة طوال هذا الرسم. إذا اعتمد الجديد على القديم فمرر دالة: \`setN((x) => x + 1)\`.

:::warning لا تعدّل الحالة، استبدلها
\`items.push(x); setItems(items)\` لا ترسم شيئًا، لأن المصفوفة هي نفسها. اكتب \`setItems([...items, x])\`. وللكائن \`setUser({ ...user, name })\`.
:::

## القيم المحسوبة ليست حالة

إذا استطعت حساب القيمة من حالة أخرى، فاحسبها أثناء الرسم: \`const total = items.length\`. لا تنشئ لها \`useState\`، وإلا ستنسى تحديثها يومًا.

:::quiz
عندك \`items\` في الحالة، وتريد عرض عدد العناصر المكتملة. ماذا تفعل؟
- [ ] \`const [doneCount, setDoneCount] = useState(0)\`
- [x] \`const doneCount = items.filter((i) => i.done).length\`
- [ ] متغير خارج المكوّن
> مصدر واحد للحقيقة، والباقي يُحسب منه.
:::

:::exercise react عدد التذاكر
1. الزر \`+\` يزيد، والزر \`-\` ينقص.
2. العدد بين 0 و5. الزر الذي لا يفيد يصبح \`disabled\`.
3. \`<output>\` يعرض العدد، و\`<p>\` يعرض السعر الكلي (سعر التذكرة 12) بالشكل \`المجموع: 24\`.
\`\`\`react starter
import { useState } from 'react';

export default function App() {
  return (
    <>
      <button>-</button>
      <output>0</output>
      <button>+</button>
      <p>المجموع: 0</p>
    </>
  );
}
\`\`\`
\`\`\`react solution
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button disabled={count === 0} onClick={() => setCount(count - 1)}>-</button>
      <output>{count}</output>
      <button disabled={count === 5} onClick={() => setCount(count + 1)}>+</button>
      <p>المجموع: {count * 12}</p>
    </>
  );
}
\`\`\`
\`\`\`js check
const [minus, plus] = $$('button')
test('الناقص معطّل عند الصفر', () => minus.disabled && !plus.disabled)
test('الزيادة تغيّر العدد والمجموع', async () => { await click(plus); await click(plus); return equal([text('output'), text('p')], ['2', 'المجموع: 24']) })
test('النقصان', async () => { await click(minus); return equal(text('output'), '1') })
test('الزائد معطّل عند 5', async () => { for (let i = 0; i < 6; i++) await click(plus); return equal(text('output'), '5') === true && plus.disabled })
test('المجموع محسوب وليس حالة ثانية', () => (source.match(/useState\\(/g) ?? []).length === 1)
\`\`\`
:::
`;export{e as default};