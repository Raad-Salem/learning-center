var e=`---
title: خطافات من صنعك
summary: إخراج المنطق من المكوّن لتستخدمه في أكثر من مكان.
minutes: 13
---
الخطاف دالة اسمها يبدأ بـ \`use\` وتستخدم خطافات أخرى. تشارك **المنطق** لا الحالة، فكل مكوّن يحصل على نسخته.

\`\`\`react live
import { useEffect, useState } from 'react';

function useWindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return width;
}

export default function App() {
  const width = useWindowWidth();
  return <p>عرض المعاينة: {width} بكسل. غيّر حجم النافذة.</p>;
}
\`\`\`

## قاعدتان

1. استدعِ الخطافات في أعلى المكوّن فقط، لا داخل \`if\` ولا حلقة ولا بعد \`return\` مبكر.
2. استدعها من مكوّن أو من خطاف آخر فقط.

السبب: React يتعرف على كل \`useState\` من **ترتيب** استدعائه. لو تغيّر الترتيب اختلطت القيم.

## خطافات أخرى مفيدة

- \`useRef\`: قيمة تبقى بين الرسومات بلا إعادة رسم، أو وصول إلى عنصر: \`ref.current.focus()\`.
- \`useMemo\`: يحفظ نتيجة حساب ثقيل. لا تستخدمه قبل أن تقيس بطئًا حقيقيًا.
- \`useReducer\`: عندما تتغير الحالة بطرق كثيرة، مثل سلة TypeScript التي كتبتها.

:::quiz
ما الخطأ هنا؟ \`if (!user) return null; const [open, setOpen] = useState(false);\`
- [ ] لا شيء
- [x] \`useState\` بعد \`return\` مبكر، فقد لا تُستدعى في كل رسم
- [ ] يجب استخدام \`useRef\`
> انقل كل الخطافات فوق أي \`return\`.
:::

:::exercise react useToggle وuseDebounced
1. \`useToggle(initial)\` تعيد \`[value, toggle]\`، و\`toggle()\` تقلب القيمة.
2. \`useDebounced(value, ms)\` تعيد القيمة بعد أن تتوقف عن التغير لمدة \`ms\`.
\`\`\`react starter
import { useEffect, useState } from 'react';

function useToggle(initial: boolean): [boolean, () => void] {
  return [initial, () => {}];
}

function useDebounced<T>(value: T, ms: number): T {
  return value;
}

export default function App() {
  const [open, toggle] = useToggle(false);
  const [text, setText] = useState('');
  const search = useDebounced(text, 80);
  return (
    <>
      <button onClick={toggle}>{open ? 'مفتوح' : 'مغلق'}</button>
      <input aria-label="بحث" value={text} onChange={(e) => setText(e.target.value)} />
      <output>{search}</output>
    </>
  );
}
\`\`\`
\`\`\`react solution
import { useEffect, useState } from 'react';

function useToggle(initial: boolean): [boolean, () => void] {
  const [value, setValue] = useState(initial);
  return [value, () => setValue((v) => !v)];
}

function useDebounced<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return settled;
}

export default function App() {
  const [open, toggle] = useToggle(false);
  const [text, setText] = useState('');
  const search = useDebounced(text, 80);
  return (
    <>
      <button onClick={toggle}>{open ? 'مفتوح' : 'مغلق'}</button>
      <input aria-label="بحث" value={text} onChange={(e) => setText(e.target.value)} />
      <output>{search}</output>
    </>
  );
}
\`\`\`
\`\`\`js check
test('التبديل', async () => { await click('button'); const a = text('button'); await click('button'); return equal([a, text('button')], ['مفتوح', 'مغلق']) })
test('القيمة لا تصل فورًا', async () => { await type('input', 'ر'); await type('input', 'راو'); return equal(text('output'), '') })
test('تصل بعد التوقف', async () => { await act(() => wait(150)); return equal(text('output'), 'راو') })
\`\`\`
:::
`;export{e as default};