var e=`---
title: النماذج
summary: كيف تجمع بيانات الزائر وترسلها، ولماذا يحتاج كل حقل إلى label وname.
minutes: 16
---
\`\`\`html
<form action="/subscribe" method="post">
  <label for="email">البريد الإلكتروني</label>
  <input id="email" name="email" type="email" autocomplete="email">
  <button type="submit">اشترك</button>
</form>
\`\`\`

ثلاثة أشياء مختلفة يخلط بينها المبتدئون:

- **\`id\`**: يربط الحقل بـ \`<label for="...">\`. لا يُرسل.
- **\`name\`**: اسم القيمة عند الإرسال. حقل بلا \`name\` **لا يُرسل أبدًا**.
- **\`label\`**: اسم الحقل للزائر. الضغط عليه يضع المؤشر في الحقل، وقارئ الشاشة ينطقه.

\`placeholder\` ليس بديلًا عن \`<label>\`، لأنه يختفي عند أول حرف.

## GET أم POST؟

- \`method="get"\`: القيم تظهر في الرابط \`?q=router\`. مناسب للبحث، ويمكن مشاركة الرابط.
- \`method="post"\`: القيم في جسم الطلب. لتسجيل الدخول وكل ما **يغيّر** بيانات.

## أنواع الأزرار

الزر داخل النموذج نوعه الافتراضي \`submit\`. إذا كان الزر يفتح قائمة أو يظهر كلمة السر، فاكتب \`type="button"\` وإلا سيرسل النموذج.

\`\`\`html live
<form>
  <label for="q">ابحث عن منتج</label>
  <input id="q" name="q" type="search">
  <button>ابحث</button>
</form>
<p id="out"></p>
<script>
  document.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new URLSearchParams(new FormData(event.target));
    document.querySelector('#out').textContent = 'سيُرسل: ?' + data;
  });
<\/script>
\`\`\`

جرّب حذف \`name="q"\` من الحقل ثم ابحث. لن يُرسل شيء.

:::quiz
نموذج يعمل، لكن حقل الهاتف لا يصل إلى الخادم أبدًا. ما السبب الأرجح؟
- [ ] الحقل بلا \`id\`
- [x] الحقل بلا \`name\`
- [ ] الحقل بلا \`placeholder\`
- [ ] الحقل بلا \`<label>\`
> المتصفح يرسل أزواج \`name=value\`. بلا اسم، لا شيء يُرسل.
:::

:::exercise html نموذج تواصل
اكتب نموذجًا يرسل إلى \`/contact\` بطريقة POST، وفيه:

1. حقل نص اسمه (\`name\`) هو \`name\`.
2. حقل بريد إلكتروني اسمه \`email\`.
3. مربع نص كبير \`<textarea>\` اسمه \`message\`.
4. زر إرسال.

كل حقل مرتبط بـ \`<label>\`.
\`\`\`html starter
<form>
</form>
\`\`\`
\`\`\`html solution
<form action="/contact" method="post">
  <p>
    <label for="name">الاسم</label>
    <input id="name" name="name" type="text" autocomplete="name">
  </p>
  <p>
    <label for="email">البريد الإلكتروني</label>
    <input id="email" name="email" type="email" autocomplete="email">
  </p>
  <p>
    <label for="message">الرسالة</label>
    <textarea id="message" name="message" rows="4"></textarea>
  </p>
  <button type="submit">أرسل الرسالة</button>
</form>
\`\`\`
\`\`\`js check
const field = (name) => $(\`form [name="\${name}"]\`)
test('يرسل إلى \`/contact\` بـ POST', () => $('form').getAttribute('action') === '/contact' && $('form').method === 'post')
test('حقل الاسم موجود', () => field('name')?.tagName === 'INPUT')
test('حقل البريد من نوع \`email\`', () => field('email')?.type === 'email')
test('الرسالة \`<textarea>\`', () => field('message')?.tagName === 'TEXTAREA')
test('كل حقل له \`<label>\`', () => ['name', 'email', 'message'].every(n => (field(n)?.labels.length ?? 0) > 0))
test('زر إرسال', () => !!$('form button:not([type=button]):not([type=reset]), form input[type=submit]'))
\`\`\`
\`\`\`hint
قيمة \`for\` في الـ \`<label>\` يجب أن تساوي \`id\` الحقل حرفًا بحرف.
\`\`\`
:::

:::project
في React تُستخدم كثيرًا مكتبة \`react-hook-form\` مع \`zod\`. المكتبة تدير القيم والأخطاء، لكن \`<label>\` و\`type\` و\`autocomplete\` ما زالت HTML تكتبه أنت.
:::
`;export{e as default};