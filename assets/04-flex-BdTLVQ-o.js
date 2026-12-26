var e=`---
title: Flexbox
summary: ترتيب العناصر في صف أو عمود وتوزيع المساحة بينها.
minutes: 17
---
أضف \`display: flex\` على **الأب**، فيصبح أبناؤه في صف واحد. ثم تتحكم بمحورين:

- \`justify-content\`: التوزيع على المحور الرئيسي (اتجاه الصف).
- \`align-items\`: المحاذاة على المحور المقابل.
- \`gap\`: المسافة بين العناصر.
- \`flex-direction: column\`: يصبح المحور الرئيسي عموديًا.

جرّب تغيير القيم:

\`\`\`html live
<div class="row">
  <div>1</div><div>2</div><div style="height:90px">3</div>
</div>
<style>
  .row {
    display: flex;
    justify-content: space-between; /* start center end space-around */
    align-items: center;            /* start end stretch */
    gap: 12px;
    height: 160px;
    background: #e3f4ed;
  }
  .row div { background: teal; color: white; padding: 20px; }
</style>
\`\`\`

## الأبناء

- \`flex: 1\`: خذ المساحة الباقية. إذا أخذها الجميع تقاسموها بالتساوي.
- \`flex-wrap: wrap\` على الأب: انزل لسطر جديد إذا لم تتسع.
- \`margin-inline-start: auto\` على ابن: يدفعه وما بعده إلى الطرف الآخر.

## التوسيط التام

\`\`\`css
.center { display: grid; place-items: center; }
/* أو */
.center { display: flex; justify-content: center; align-items: center; }
\`\`\`

:::quiz
الأب \`flex-direction: column\`، وتريد توسيط الأبناء **أفقيًا**. ماذا تستخدم؟
- [ ] \`justify-content: center\`
- [x] \`align-items: center\`
- [ ] \`text-align: center\`
> في العمود صار المحور الرئيسي عموديًا، فالأفقي هو المحور المقابل، ومسؤوله \`align-items\`.
:::

:::exercise html شريط الموقع
رتّب \`header\`:

1. الشعار والقائمة والزر في صف واحد، ومحاذاتها العمودية في الوسط.
2. مسافة 16 بكسل بينها.
3. الزر في الطرف الآخر، والقائمة بجانب الشعار.
4. روابط \`nav\` نفسها في صف بمسافة 12 بكسل.
\`\`\`html starter
<header>
  <strong>شبكتي</strong>
  <nav><a href="#1">الباقات</a><a href="#2">الدعم</a></nav>
  <button>دخول</button>
</header>
<style>
  header { background: #e3f4ed; padding: 12px; }
</style>
\`\`\`
\`\`\`html solution
<header>
  <strong>شبكتي</strong>
  <nav><a href="#1">الباقات</a><a href="#2">الدعم</a></nav>
  <button>دخول</button>
</header>
<style>
  header {
    background: #e3f4ed;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 16px;
  }
  nav { display: flex; gap: 12px; }
  button { margin-inline-start: auto; }
</style>
\`\`\`
\`\`\`js check
const box = (s) => $(s).getBoundingClientRect()
test('\`header\` صف flex محاذى في الوسط', () => css('header', 'display') === 'flex' && css('header', 'align-items') === 'center')
test('المسافة 16', () => equal(css('header', 'column-gap'), '16px'))
test('القائمة بجانب الشعار', () => Math.abs(box('strong').left - box('nav').right - 16) < 2)
test('الزر في الطرف الآخر', () => Math.abs(box('button').left - box('header').left - 12) < 2)
test('روابط القائمة في صف', () => css('nav', 'display') === 'flex' && css('nav', 'column-gap') === '12px')
\`\`\`
\`\`\`hint
الهامش \`auto\` على الزر يأكل كل المساحة الفارغة: \`margin-inline-start: auto\`.
\`\`\`
:::

:::project
في Tailwind نفس الخصائص بأسماء قصيرة: \`flex items-center justify-between gap-4\`. وفي React Native كل \`View\` هي flex أصلًا، لكن اتجاهها الافتراضي **عمود**.
:::
`;export{e as default};