var e=`---
title: Grid
summary: شبكة صفوف وأعمدة، وبطاقات تتجاوب وحدها بلا media query.
minutes: 15
---
Flexbox لاتجاه واحد، وGrid لاتجاهين معًا.

\`\`\`html live
<div class="grid">
  <div class="wide">1</div><div>2</div><div>3</div><div>4</div>
</div>
<style>
  .grid {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 12px;
  }
  .grid div { background: teal; color: white; padding: 20px; }
  .wide { grid-column: span 2; }
</style>
\`\`\`

\`fr\` حصة من المساحة المتاحة. \`2fr 1fr 1fr\` تعني النصف، ثم الربع، ثم الربع.

## السطر الذي ستستخدمه دائمًا

\`\`\`css
grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
\`\`\`

اقرأها: ضع أكبر عدد من الأعمدة، كل واحد 220 بكسل على الأقل، ووزّع الباقي بالتساوي. على الهاتف عمود، وعلى الشاشة الكبيرة أربعة.

## تخطيط صفحة بالأسماء

\`\`\`html live
<div class="page">
  <header>الرأس</header><aside>الجانب</aside><main>المحتوى</main>
</div>
<style>
  .page {
    display: grid;
    grid-template: "head head" auto
                   "side main" 160px / 120px 1fr;
    gap: 8px;
  }
  .page > * { background: #dbe9ff; padding: 10px; }
  header { grid-area: head; }
  aside { grid-area: side; }
  main { grid-area: main; }
</style>
\`\`\`

:::quiz
شبكة بطاقات منتجات تتجاوب مع كل الشاشات. ما الأنسب؟
- [ ] \`grid-template-columns: 1fr 1fr 1fr\`
- [x] \`grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))\`
- [ ] \`grid-template-columns: 33%\`
> الأولى تبقى ثلاثة أعمدة ضيقة على الهاتف.
:::

:::exercise html معرض منتجات
1. اجعل \`.shop\` شبكة بطاقات تتجاوب وحدها، وأقل عرض للبطاقة 150 بكسل.
2. المسافة بين البطاقات 16 بكسل.
3. البطاقة \`.featured\` تمتد على الصف كله (\`grid-column: 1 / -1\`).
\`\`\`html starter
<div class="shop">
  <article class="featured">عرض الأسبوع</article>
  <article>راوتر</article>
  <article>سويتش</article>
  <article>كابل</article>
  <article>كاميرا</article>
</div>
<style>
  article { background: #dbe9ff; padding: 20px; }
</style>
\`\`\`
\`\`\`html solution
<div class="shop">
  <article class="featured">عرض الأسبوع</article>
  <article>راوتر</article>
  <article>سويتش</article>
  <article>كابل</article>
  <article>كاميرا</article>
</div>
<style>
  article { background: #dbe9ff; padding: 20px; }
  .shop {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 16px;
  }
  .featured { grid-column: 1 / -1; }
</style>
\`\`\`
\`\`\`js check
const cols = () => css('.shop', 'grid-template-columns').split(' ').filter(c => parseFloat(c) > 0).length
test('شبكة بمسافة 16', () => css('.shop', 'display') === 'grid' && css('.shop', 'column-gap') === '16px')
test('عمود واحد عند عرض 200', async () => { $('.shop').style.width = '200px'; await wait(20); return equal(cols(), 1) })
test('ثلاثة أعمدة عند عرض 500', async () => { $('.shop').style.width = '500px'; await wait(20); return equal(cols(), 3) })
test('بطاقة العرض بعرض الصف', () => Math.abs($('.featured').getBoundingClientRect().width - $('.shop').getBoundingClientRect().width) < 2)
\`\`\`
:::
`;export{e as default};