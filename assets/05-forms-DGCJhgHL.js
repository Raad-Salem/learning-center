var e=`---
title: النماذج في React
summary: حقول تتحكم بها الحالة، ورسائل خطأ في مكانها.
minutes: 15
---
الحقل **المتحكَّم به** قيمته من الحالة، وكل حرف يحدّثها:

\`\`\`react live
import { useState } from 'react';

export default function App() {
  const [form, setForm] = useState({ name: '', city: 'amman' });

  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  return (
    <form onSubmit={(event) => { event.preventDefault(); console.log(form); }}>
      <label>الاسم <input name="name" value={form.name} onChange={change} /></label>
      <label>المدينة
        <select name="city" value={form.city} onChange={change}>
          <option value="amman">عمّان</option>
          <option value="irbid">إربد</option>
        </select>
      </label>
      <button>أرسل</button>
      <pre dir="ltr">{JSON.stringify(form)}</pre>
    </form>
  );
}
\`\`\`

\`[event.target.name]\` تستخدم اسم الحقل كمفتاح، فتكفي دالة واحدة لكل الحقول.

لو كتبت \`value\` بلا \`onChange\` فلن يستطيع أحد الكتابة. الحالة لم تتغير، فيبقى الحقل كما هو.

## متى تعرض الخطأ؟

ليس أثناء كتابة أول حرف. اعرضه بعد محاولة الإرسال أو مغادرة الحقل. واربطه بالحقل بـ \`aria-describedby\` كما تعلمت في الوصولية.

:::project
للنماذج الكبيرة تُستخدم عادة \`react-hook-form\` مع \`zod\`: المكتبة تحفظ القيم بلا رسم مع كل حرف، والمخطط يفحصها. القواعد نفسها بكود أقل.
:::

:::exercise react نموذج اشتراك
1. حقل البريد يتحكم به \`useState\`.
2. عند الإرسال: إذا لم يحتوِ البريد على \`@\`، يظهر \`<p role="alert">بريد غير صحيح</p>\`.
3. إذا كان صحيحًا، يختفي النموذج ويظهر \`<p role="status">شكرًا، سنراسلك على ...</p>\` وفيه البريد.
4. لا خطأ قبل محاولة الإرسال، ويختفي الخطأ عندما يعدّل الزائر الحقل.
\`\`\`react starter
import { useState } from 'react';

export default function App() {
  return (
    <form noValidate>
      <label>البريد <input type="email" name="email" /></label>
      <button>اشترك</button>
    </form>
  );
}
\`\`\`
\`\`\`react solution
import { useState } from 'react';

export default function App() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (done) return <p role="status">شكرًا، سنراسلك على {email}</p>;

  function submit(event) {
    event.preventDefault();
    if (email.includes('@')) setDone(true);
    else setError('بريد غير صحيح');
  }

  return (
    <form noValidate onSubmit={submit}>
      <label>
        البريد{' '}
        <input
          type="email"
          name="email"
          value={email}
          aria-describedby="email-error"
          onChange={(event) => { setEmail(event.target.value); setError(''); }}
        />
      </label>
      <button>اشترك</button>
      {error && <p role="alert" id="email-error">{error}</p>}
    </form>
  );
}
\`\`\`
\`\`\`js check
test('لا خطأ في البداية', () => !$('[role=alert]'))
test('خطأ عند بريد غير صحيح', async () => { await type('input', 'laila'); await click('button'); return equal(text('[role=alert]'), 'بريد غير صحيح') })
test('الخطأ يختفي عند التعديل', async () => { await type('input', 'laila@'); return !$('[role=alert]') })
test('رسالة النجاح فيها البريد', async () => { await type('input', 'laila@mail.com'); await click('button'); return !$('form') && text('[role=status]').includes('laila@mail.com') })
\`\`\`
\`\`\`hint
ثلاث قيم: \`email\` و\`error\` و\`done\`. وعندما تكون \`done\` صحيحة أعد رسالة الشكر قبل النموذج.
\`\`\`
:::
`;export{e as default};