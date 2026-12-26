var e=`---
title: عناصر تفاعلية جاهزة
summary: قوائم تُفتح وتُغلق، ونوافذ حوار، وعناصر منبثقة، بأقل قدر من JavaScript.
minutes: 13
---
## details وsummary

سؤال وجواب يُفتح بالضغط، بلا أي كود:

\`\`\`html live
<details>
  <summary>كم يستغرق التوصيل؟</summary>
  <p>من يومين إلى ثلاثة داخل عمّان.</p>
</details>
<details>
  <summary>هل يوجد ضمان؟</summary>
  <p>نعم، سنتان على كل الأجهزة.</p>
</details>
\`\`\`

إذا أعطيت عدة \`<details>\` نفس \`name\`، يُغلق المفتوح عند فتح غيره.

## dialog

نافذة حوار حقيقية: تحبس التنقل بلوحة المفاتيح داخلها، وتُغلق بـ Esc، ثم تعيد التركيز إلى مكانه. بناء هذا يدويًا صعب.

\`\`\`html live
<button id="open">احذف الحساب</button>
<dialog id="box" aria-labelledby="title">
  <h2 id="title">هل تريد حذف الحساب؟</h2>
  <p>لا يمكن التراجع عن هذه الخطوة.</p>
  <form method="dialog">
    <button value="cancel">تراجع</button>
    <button value="delete">احذف</button>
  </form>
</dialog>
<script>
  const box = document.querySelector('#box');
  document.querySelector('#open').addEventListener('click', () => box.showModal());
<\/script>
\`\`\`

- \`showModal()\` يفتحها فوق الصفحة ويعطّل ما خلفها.
- \`method="dialog"\` يجعل أزرار النموذج تغلق النافذة.

## popover

لقائمة أو تلميح لا يعطّل بقية الصفحة:

\`\`\`html live
<button popovertarget="menu">خيارات</button>
<div id="menu" popover>
  <p>تعديل</p>
  <p>مشاركة</p>
</div>
\`\`\`

يُغلق بالضغط خارجه أو بـ Esc، ولا يحتاج JavaScript.

:::quiz
تأكيد حذف يجب أن يوقف الزائر حتى يقرر. ما الأنسب؟
- [ ] \`<details>\`
- [ ] \`popover\`
- [x] \`<dialog>\` مع \`showModal()\`
- [ ] \`<div>\` بموضع ثابت
> النافذة الحاجبة (modal) تعطّل ما خلفها وتدير التركيز، وهذا بالضبط ما يحتاجه تأكيد الحذف.
:::

:::exercise html أسئلة شائعة ونافذة
1. اكتب سؤالين بـ \`<details>\`، ولهما نفس \`name\` حتى يُفتح واحد فقط.
2. اجعل زر "قائمة" يفتح العنصر \`#list\` كـ popover بدون JavaScript.
\`\`\`html starter
<button>قائمة</button>
<div id="list">محتوى القائمة</div>
\`\`\`
\`\`\`html solution
<details name="faq">
  <summary>كيف أطلب؟</summary>
  <p>أضف المنتج إلى السلة ثم أكمل الدفع.</p>
</details>
<details name="faq">
  <summary>كيف أرجع منتجًا؟</summary>
  <p>خلال 14 يومًا من الاستلام.</p>
</details>

<button popovertarget="list">قائمة</button>
<div id="list" popover>محتوى القائمة</div>
\`\`\`
\`\`\`js check
test('سؤالان بـ \`<details>\`', () => $$('details').length >= 2)
test('كل سؤال يبدأ بـ \`<summary>\` فيه نص', () => $$('details').length > 0 && $$('details').every(d => d.firstElementChild?.tagName === 'SUMMARY' && text(d.firstElementChild)))
test('فتح سؤال يغلق الآخر', async () => { const [a, b] = $$('details'); a.open = true; b.open = true; await wait(20); return a.open === false })
test('الزر يفتح القائمة', async () => { await click('button'); return $('#list').matches(':popover-open') })
\`\`\`
\`\`\`hint
الزر يحتاج \`popovertarget="list"\`، والعنصر نفسه يحتاج خاصية \`popover\`.
\`\`\`
:::

:::project
مكتبة Radix (\`@radix-ui/react-dialog\` وأخواتها)، وهي أساس shadcn/ui، تبني نفس السلوك بمكوّنات React. الآن تعرف ما الذي تحله لك: التركيز، وEsc، وتعطيل الخلفية.
:::
`;export{e as default};