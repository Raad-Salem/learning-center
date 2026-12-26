var e=`---
title: مشروع: بطاقات الأسعار
summary: قسم أسعار متجاوب، بمتغيرات ألوان ووضع داكن.
minutes: 30
---
الـ HTML جاهز، والـ CSS عليك كله. ابنِ قسم أسعار مثل الذي تراه في أي موقع اشتراكات.

:::exercise html قسم الأسعار
1. عرّف على \`:root\` المتغيرات \`--ink\` و\`--surface\` و\`--brand\`، واستخدمها كلها.
2. غيّر \`--ink\` و\`--surface\` داخل \`prefers-color-scheme: dark\`.
3. \`.plans\` شبكة متجاوبة، أقل عرض للبطاقة 200 بكسل، ومسافة 20.
4. كل \`.plan\` عمود flex، حشوتها 24 بكسل على الأقل، وزواياها دائرية.
5. الزر في أسفل البطاقة دائمًا، حتى لو كان محتواها أقصر.
6. \`.popular\` لها حد بلون \`--brand\`.
\`\`\`html starter
<section class="plans">
  <article class="plan">
    <h3>أساسية</h3><p class="price">20</p>
    <ul><li>100 Mbps</li></ul>
    <button>اختر</button>
  </article>
  <article class="plan popular">
    <h3>عائلية</h3><p class="price">30</p>
    <ul><li>300 Mbps</li><li>راوتر مجاني</li><li>تركيب سريع</li><li>دعم على مدار الساعة</li></ul>
    <button>اختر</button>
  </article>
  <article class="plan">
    <h3>أعمال</h3><p class="price">60</p>
    <ul><li>600 Mbps</li><li>IP ثابت</li></ul>
    <button>اختر</button>
  </article>
</section>
<style>
  * { box-sizing: border-box; }

</style>
\`\`\`
\`\`\`html solution
<section class="plans">
  <article class="plan">
    <h3>أساسية</h3><p class="price">20</p>
    <ul><li>100 Mbps</li></ul>
    <button>اختر</button>
  </article>
  <article class="plan popular">
    <h3>عائلية</h3><p class="price">30</p>
    <ul><li>300 Mbps</li><li>راوتر مجاني</li><li>تركيب سريع</li><li>دعم على مدار الساعة</li></ul>
    <button>اختر</button>
  </article>
  <article class="plan">
    <h3>أعمال</h3><p class="price">60</p>
    <ul><li>600 Mbps</li><li>IP ثابت</li></ul>
    <button>اختر</button>
  </article>
</section>
<style>
  * { box-sizing: border-box; }
  :root { --ink: #14213d; --surface: #f1f5f9; --brand: #0b7a5a; }
  @media (prefers-color-scheme: dark) {
    :root { --ink: #eaf0f7; --surface: #18263c; }
  }
  .plans {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
  }
  .plan {
    display: flex;
    flex-direction: column;
    padding: 24px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: var(--surface);
    color: var(--ink);
  }
  .popular { border-color: var(--brand); }
  .price { font-size: 2.5rem; margin: 0; }
  button {
    margin-block-start: auto;
    padding: 10px;
    border: 0;
    border-radius: 8px;
    background: var(--brand);
    color: white;
  }
</style>
\`\`\`
\`\`\`js check
const v = (n) => css(document.documentElement, n).trim()
test('المتغيرات الثلاثة معرّفة ومستخدمة', () => ['--ink', '--surface', '--brand'].every(n => v(n) && new RegExp(\`var\\\\(\\\\s*\${n}\`).test(source)))
test('الوضع الداكن يغيّر \`--ink\` و\`--surface\`', () => /prefers-color-scheme:\\s*dark[\\s\\S]*--ink[\\s\\S]*--surface|prefers-color-scheme:\\s*dark[\\s\\S]*--surface[\\s\\S]*--ink/.test(source))
test('شبكة بمسافة 20', () => css('.plans', 'display') === 'grid' && css('.plans', 'column-gap') === '20px')
test('ثلاث بطاقات جنبًا لجنب عند عرض 700', async () => { $('.plans').style.width = '700px'; await wait(20); const tops = $$('.plan').map(p => Math.round(p.getBoundingClientRect().top)); return new Set(tops).size === 1 })
test('الأزرار على خط واحد في الأسفل', () => new Set($$('.plan button').map(b => Math.round(b.getBoundingClientRect().bottom))).size === 1)
test('بطاقة واحدة في الصف عند عرض 300', async () => { $('.plans').style.width = '300px'; await wait(20); const lefts = $$('.plan').map(p => Math.round(p.getBoundingClientRect().left)); return new Set(lefts).size === 1 })
test('الحشوة والزوايا', () => parseFloat(css('.plan', 'padding-top')) >= 24 && parseFloat(css('.plan', 'border-top-left-radius')) > 0)
test('حد البطاقة المميزة بلون \`--brand\`', () => { const p = document.createElement('i'); p.style.color = 'var(--brand)'; document.body.append(p); return css('.popular', 'border-top-color') === css(p, 'color') && parseFloat(css('.popular', 'border-top-width')) > 0 })
\`\`\`
\`\`\`hint
الزر في الأسفل: البطاقة \`flex\` عمود، والزر \`margin-block-start: auto\`.
\`\`\`
:::
`;export{e as default};