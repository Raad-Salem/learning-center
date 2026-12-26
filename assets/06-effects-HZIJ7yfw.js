var e=`---
title: التأثيرات useEffect
summary: ربط المكوّن بشيء خارج React، وتنظيفه، ومتى لا تحتاجه أصلًا.
minutes: 16
---
\`useEffect\` تشغّل كودًا **بعد** ظهور المكوّن، لربطه بشيء خارج React: مؤقّت، مستمع على النافذة، اشتراك، عنوان الصفحة.

\`\`\`react live
import { useEffect, useState } from 'react';

function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id); // التنظيف
  }, []);

  return <p>{time.toLocaleTimeString('ar-JO')}</p>;
}

export default function App() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <button onClick={() => setShown(!shown)}>{shown ? 'أخفِ' : 'أظهر'} الساعة</button>
      {shown && <Clock />}
    </>
  );
}
\`\`\`

بلا التنظيف سيستمر المؤقّت بعد إخفاء الساعة.

## مصفوفة الاعتماد

| الكتابة | متى يعمل |
|---|---|
| \`useEffect(fn)\` | بعد كل رسم |
| \`useEffect(fn, [])\` | مرة بعد الظهور |
| \`useEffect(fn, [userId])\` | عند الظهور، وكلما تغيّر \`userId\` |

كل قيمة من المكوّن تستخدمها في الداخل يجب أن تكون في المصفوفة. قاعدة ESLint \`react-hooks/exhaustive-deps\` تنبّهك، فلا تسكتها.

## لا تحتاج useEffect من أجل

- حساب قيمة من الحالة: احسبها أثناء الرسم.
- الاستجابة لضغطة زر: افعلها في دالة الحدث.
- تصفية قائمة: \`filter\` أثناء الرسم.

كل \`useEffect\` فيها \`setState\` من حالة أخرى علامة على أنك لا تحتاجها.

:::quiz
لماذا يعمل التأثير مرتين عند التطوير؟
- [ ] خطأ في React
- [x] \`StrictMode\` يظهر المكوّن ويزيله ويعيده ليكشف التنظيف الناقص
- [ ] لأن المصفوفة فارغة
> يحدث في التطوير فقط. إذا سبب مشكلة، فالغالب أن التنظيف ناقص.
:::

:::exercise react مؤقّت عدّ تنازلي
المكوّن \`Countdown\` يستلم \`from\`:

1. يعرض الرقم في \`<output>\` وينقص واحدًا كل 100 جزء من الألف من الثانية.
2. عند الصفر يتوقف ويعرض \`انتهى\` بدل الرقم.
3. ينظّف المؤقّت.
\`\`\`react starter
import { useEffect, useState } from 'react';

function Countdown({ from }: { from: number }) {
  const [left, setLeft] = useState(from);

  return <output>{left}</output>;
}

export default function App() {
  return <Countdown from={3} />;
}
\`\`\`
\`\`\`react solution
import { useEffect, useState } from 'react';

function Countdown({ from }: { from: number }) {
  const [left, setLeft] = useState(from);

  useEffect(() => {
    if (left === 0) return;
    const id = setTimeout(() => setLeft(left - 1), 100);
    return () => clearTimeout(id);
  }, [left]);

  return <output>{left === 0 ? 'انتهى' : left}</output>;
}

export default function App() {
  return <Countdown from={3} />;
}
\`\`\`
\`\`\`js check
const pause = (ms) => act(() => wait(ms))
test('ينتهي بعد العد', async () => { for (let i = 0; i < 8; i++) await pause(110); return equal(text('output'), 'انتهى') })
test('يبقى متوقفًا', async () => { await pause(250); return equal(text('output'), 'انتهى') })
test('يستخدم \`useEffect\` مع تنظيف', () => /useEffect\\(/.test(source) && /return\\s*\\(\\)\\s*=>[\\s\\S]*clear(Timeout|Interval)/.test(source))
\`\`\`
\`\`\`hint
أبسط حل: \`setTimeout\` واحد يُنشأ من جديد كلما تغيّرت \`left\`، لأنها في مصفوفة الاعتماد.
\`\`\`
:::
`;export{e as default};