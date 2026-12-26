var e=`---
title: الخصائص Props
summary: تمرير البيانات من الأب إلى الابن، ومكوّن واحد لبيانات كثيرة.
minutes: 13
---
\`\`\`react live
type ProductCardProps = {
  name: string;
  price: number;
  isNew?: boolean;
};

function ProductCard({ name, price, isNew = false }: ProductCardProps) {
  return (
    <article style={{ border: '1px solid #ccc', padding: 12, marginBlock: 8 }}>
      <h3>{name} {isNew && <mark>جديد</mark>}</h3>
      <p>{price} دينار</p>
    </article>
  );
}

export default function App() {
  return (
    <>
      <ProductCard name="راوتر" price={89} isNew />
      <ProductCard name="كابل" price={7} />
    </>
  );
}
\`\`\`

- النص بين علامتي اقتباس، وكل ما عداه بين \`{ }\`.
- \`isNew\` وحدها تعني \`isNew={true}\`.
- الخصائص **للقراءة فقط**. الابن لا يعدّلها.

## children

ما تضعه بين وسمي المكوّن يصله في \`children\`:

\`\`\`react live
function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ background: '#e3f4ed', padding: 16 }}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <Panel title="تنبيه">
      <p>الصيانة الليلة من 12 إلى 2.</p>
    </Panel>
  );
}
\`\`\`

## من الابن إلى الأب

مرّر دالة، والابن يستدعيها: \`<ProductCard onAdd={() => addToCart(product)} />\`. البيانات تنزل، والأحداث تصعد.

:::quiz
أي سطر يمرر الرقم 5 كرقم؟
- [ ] \`<Stars count="5" />\`
- [x] \`<Stars count={5} />\`
- [ ] \`<Stars count=5 />\`
> الأول نص \`'5'\`، والثالث كتابة خاطئة.
:::

:::exercise react زر قابل لإعادة الاستخدام
اكتب المكوّن \`Button\`:

- يعرض \`children\`.
- \`kind\` قيمتها \`'primary'\` أو \`'danger'\`، وافتراضيًا \`'primary'\`، وتصبح هي \`className\`.
- \`onPress\` دالة تُستدعى عند الضغط.

الـ \`App\` جاهز فلا تغيّره.
\`\`\`react starter
function Button() {
  return <button></button>;
}

export default function App() {
  const [message, setMessage] = React.useState('');
  return (
    <>
      <Button onPress={() => setMessage('حُفظ')}>احفظ</Button>
      <Button kind="danger" onPress={() => setMessage('حُذف')}>احذف</Button>
      <p>{message}</p>
    </>
  );
}
\`\`\`
\`\`\`react solution
type ButtonProps = {
  kind?: 'primary' | 'danger';
  onPress: () => void;
  children: React.ReactNode;
};

function Button({ kind = 'primary', onPress, children }: ButtonProps) {
  return (
    <button type="button" className={kind} onClick={onPress}>
      {children}
    </button>
  );
}

export default function App() {
  const [message, setMessage] = React.useState('');
  return (
    <>
      <Button onPress={() => setMessage('حُفظ')}>احفظ</Button>
      <Button kind="danger" onPress={() => setMessage('حُذف')}>احذف</Button>
      <p>{message}</p>
    </>
  );
}
\`\`\`
\`\`\`js check
test('النص من \`children\`', () => equal($$('button').map(b => text(b)), ['احفظ', 'احذف']))
test('الصنف الافتراضي والمخصص', () => equal($$('button').map(b => b.className), ['primary', 'danger']))
test('الضغط على احفظ', async () => { await click('.primary'); return equal(text('p'), 'حُفظ') })
test('الضغط على احذف', async () => { await click('.danger'); return equal(text('p'), 'حُذف') })
\`\`\`
\`\`\`hint
\`onPress\` خاصية من اختراعك. الزر الحقيقي يحتاج \`onClick={onPress}\`.
\`\`\`
:::
`;export{e as default};