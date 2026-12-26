var e=`---
title: جلب البيانات
summary: حالات التحميل والخطأ والنجاح، والطلب القديم الذي يصل متأخرًا.
minutes: 16
---
كل شاشة تجلب بيانات لها أربع حالات: تحميل، وخطأ، وفارغة، وجاهزة. نسيان واحدة منها هو سبب معظم الشاشات البيضاء.

\`\`\`react live
import { useEffect, useState } from 'react';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; name: string };

function User({ id }: { id: number }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let current = true;
    setState({ status: 'loading' });
    fetch(\`https://jsonplaceholder.typicode.com/users/\${id}\`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((user) => current && setState({ status: 'ready', name: user.name }))
      .catch(() => current && setState({ status: 'error' }));
    return () => { current = false; };
  }, [id]);

  if (state.status === 'loading') return <p>نحمّل…</p>;
  if (state.status === 'error') return <p>تعذّر التحميل. تأكد من الإنترنت.</p>;
  return <h2 dir="ltr">{state.name}</h2>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <>
      <button onClick={() => setId(id + 1)}>المستخدم التالي</button>
      <User id={id} />
    </>
  );
}
\`\`\`

## لماذا current؟

المستخدم انتقل من 1 إلى 2 بسرعة، ورد 2 وصل أولًا ثم وصل رد 1. بلا \`current\` ستعرض الشاشة المستخدم الخطأ. التنظيف يجعل الرد القديم بلا أثر.

:::project
في المشاريع الحقيقية تتولى \`TanStack Query\` كل هذا:

\`\`\`tsx
const { data, isPending, isError } = useQuery({
  queryKey: ['products', category],
  queryFn: () => fetchProducts(category),
});
\`\`\`

\`queryKey\` تشبه مصفوفة الاعتماد: كلما تغيّرت طلبت من جديد، وتحفظ النتائج السابقة. لا تكتب \`useEffect\` للجلب في مشروع حقيقي إذا كانت عندك.
:::

:::exercise react قائمة منتجات من API
الدالة \`fetchProducts()\` جاهزة وتعيد Promise. اكتب المكوّن بحيث يعرض:

1. \`<p>نحمّل المنتجات…</p>\` أثناء الانتظار.
2. \`<ul>\` فيها الأسماء عند النجاح.
3. \`<p role="alert">\` وزر \`أعد المحاولة\` عند الفشل. والزر يطلب من جديد.

أول طلب سيفشل عمدًا، والثاني سينجح.
\`\`\`js setup
let calls = 0;
globalThis.fetchProducts = () => new Promise((resolve, reject) => {
  const attempt = ++calls;
  setTimeout(() => (attempt === 1 ? reject(new Error('انقطع الاتصال')) : resolve([{ id: 1, name: 'راوتر' }, { id: 2, name: 'كابل' }])), 60);
});
\`\`\`
\`\`\`react starter
import { useEffect, useState } from 'react';

declare function fetchProducts(): Promise<{ id: number; name: string }[]>;

export default function App() {
  return null;
}
\`\`\`
\`\`\`react solution
import { useEffect, useState } from 'react';

declare function fetchProducts(): Promise<{ id: number; name: string }[]>;

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; products: { id: number; name: string }[] };

export default function App() {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState({ status: 'loading' });
    fetchProducts()
      .then((products) => current && setState({ status: 'ready', products }))
      .catch(() => current && setState({ status: 'error' }));
    return () => { current = false; };
  }, [attempt]);

  if (state.status === 'loading') return <p>نحمّل المنتجات…</p>;
  if (state.status === 'error') {
    return (
      <>
        <p role="alert">تعذّر تحميل المنتجات.</p>
        <button onClick={() => setAttempt(attempt + 1)}>أعد المحاولة</button>
      </>
    );
  }
  return <ul>{state.products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}
\`\`\`
\`\`\`js check
test('رسالة التحميل أولًا', () => equal(text('p'), 'نحمّل المنتجات…'))
test('رسالة الفشل مع زر', async () => { await act(() => wait(120)); return !!$('[role=alert]') && $$('button').some(b => text(b) === 'أعد المحاولة') })
test('إعادة المحاولة تعرض التحميل', async () => { await click('button'); return equal(text('p'), 'نحمّل المنتجات…') })
test('ثم المنتجات', async () => { await act(() => wait(120)); return equal($$('li').map(l => text(l)), ['راوتر', 'كابل']) })
\`\`\`
\`\`\`hint
حالة \`attempt\` في مصفوفة الاعتماد: زيادتها تعيد تشغيل التأثير.
\`\`\`
:::
`;export{e as default};