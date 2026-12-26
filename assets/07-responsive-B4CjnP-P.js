var e=`---
title: التجاوب مع الشاشات
summary: من الهاتف أولًا، ثم إضافات للشاشات الأكبر، ووضع داكن.
minutes: 14
---
اكتب للهاتف أولًا، لأنه الأبسط: عمود واحد. ثم أضف للشاشات الأكبر:

\`\`\`html live
<div class="layout"><main>المحتوى</main><aside>جانبي</aside></div>
<style>
  .layout { display: grid; gap: 12px; }
  .layout > * { background: #dbe9ff; padding: 20px; }

  @media (min-width: 40rem) {
    .layout { grid-template-columns: 2fr 1fr; }
  }
</style>
\`\`\`

لا تبدأ من أجهزة معينة. وسّع النافذة ببطء، وعندما يبدأ الشكل بالضعف أضف نقطة تحول هناك.

## قلّل الحاجة إلى media query

- \`max-width: 100%\` للصور.
- \`repeat(auto-fit, minmax(…))\` للبطاقات.
- \`flex-wrap: wrap\` للأزرار.
- \`clamp()\` للخطوط.
- \`width: min(100% - 2rem, 70rem)\` للحاوية.

## حسب الحاوية لا الشاشة

البطاقة قد تكون في عمود ضيق على شاشة كبيرة. \`@container\` تسأل عن عرض الأب:

\`\`\`css
.sidebar { container-type: inline-size; }
@container (min-width: 400px) {
  .card { display: flex; }
}
\`\`\`

## تفضيلات المستخدم

\`\`\`css
@media (prefers-color-scheme: dark) { :root { --bg: #101b2d; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
\`\`\`

:::quiz
ما معنى "Mobile first" في CSS؟
- [ ] تصميم للهاتف فقط
- [x] القواعد الأساسية للهاتف، و\`min-width\` تضيف للأكبر
- [ ] استخدام \`max-width\` في كل القواعد
> فتبقى القواعد الأساسية بسيطة، ولا تكتب شكلًا للكبيرة ثم تلغيه للصغيرة.
:::

:::exercise html حاوية تتجاوب
1. \`.container\` عرضها 100% ناقص 32 بكسل، ولا تتجاوز 600 بكسل، وفي المنتصف.
2. \`.cols\` عمود واحد افتراضيًا، وعمودان متساويان عندما يكون عرض الشاشة 500 بكسل أو أكثر.
\`\`\`html starter
<div class="container">
  <div class="cols"><p>الأول</p><p>الثاني</p></div>
</div>
<style>
  p { background: #dbe9ff; padding: 16px; margin: 0; }

</style>
\`\`\`
\`\`\`html solution
<div class="container">
  <div class="cols"><p>الأول</p><p>الثاني</p></div>
</div>
<style>
  p { background: #dbe9ff; padding: 16px; margin: 0; }
  .container { width: min(100% - 32px, 600px); margin-inline: auto; }
  .cols { display: grid; gap: 12px; }
  @media (min-width: 500px) {
    .cols { grid-template-columns: 1fr 1fr; }
  }
</style>
\`\`\`
\`\`\`js check
// نفتح نفس الصفحة بعرضين مختلفين ونقيس كل واحد
const at = async (width) => {
  const f = document.createElement('iframe');
  f.style.cssText = \`width:\${width}px;height:300px;border:0;position:absolute;visibility:hidden\`;
  f.srcdoc = \`<!doctype html><html dir="rtl"><style>body{margin:0}</style>\${source}<script>addEventListener('load',()=>{const c=document.querySelector('.container').getBoundingClientRect();parent.postMessage({probe:\${width},w:c.width,l:c.left,r:innerWidth-c.right,cols:getComputedStyle(document.querySelector('.cols')).gridTemplateColumns.split(' ').length},'*')})<\\/script>\`;
  const got = new Promise(done => addEventListener('message', function on(e) { if (e.data?.probe === width) { removeEventListener('message', on); done(e.data) } }));
  document.body.append(f);
  const result = await got;
  f.remove();
  return result;
}
test('على الهاتف: هامش 16 من كل جهة', async () => equal((await at(400)).w, 368))
test('على الهاتف: عمود واحد', async () => equal((await at(400)).cols, 1))
test('على الشاشة الكبيرة: لا تتجاوز 600 وفي المنتصف', async () => { const r = await at(900); return equal(r.w, 600) === true && Math.abs(r.l - r.r) < 2 })
test('على الشاشة الكبيرة: عمودان', async () => equal((await at(900)).cols, 2))
\`\`\`
\`\`\`hint
\`width: min(100% - 32px, 600px)\` تختار الأصغر من القيمتين.
\`\`\`
:::
`;export{e as default};