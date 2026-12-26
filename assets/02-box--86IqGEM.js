var e=`---
title: الصندوق والمسافات
summary: المحتوى والحشوة والحد والهامش، ولماذا يخرج العنصر عن حجمه.
minutes: 13
---
كل عنصر صندوق من أربع طبقات، من الداخل للخارج: **content** ثم **padding** (مسافة داخل الحد) ثم **border** ثم **margin** (مسافة خارجه).

\`\`\`html live
<div class="card">محتوى</div>
<style>
  .card {
    width: 200px;
    padding: 20px;
    border: 4px solid teal;
    margin: 30px;
    background: #e3f4ed;
  }
</style>
\`\`\`

عرض الصندوق الفعلي هنا 248 بكسل لا 200، لأن \`width\` للمحتوى فقط. لهذا يبدأ كل مشروع بهذا السطر، فيصبح العرض شاملًا للحشوة والحد:

\`\`\`css
*, *::before, *::after { box-sizing: border-box; }
\`\`\`

## القيم المختصرة

\`padding: 10px 20px\` تعني 10 فوق وتحت، و20 على الجانبين. وأربع قيم تعني: فوق، يمين، تحت، يسار.

## اتجاه يناسب العربي والإنجليزي

بدل \`left\` و\`right\` استخدم الخصائص المنطقية، فتنقلب وحدها مع \`dir\`:

| القديم | المنطقي |
|---|---|
| \`margin-left\` في صفحة عربية | \`margin-inline-end\` |
| \`padding-left\` و\`padding-right\` | \`padding-inline\` |
| \`text-align: right\` | \`text-align: start\` |

:::note الهوامش تندمج
هامشان عموديان متلاصقان لا يُجمعان، بل يفوز الأكبر. وهذا لا يحدث داخل flex أو grid، حيث نستخدم \`gap\`.
:::

:::predict
مع \`box-sizing: border-box\`، كم بكسل عرض العنصر الكامل على الشاشة بدون الهامش؟
\`\`\`css
.box { width: 300px; padding: 20px; border: 5px solid; margin: 10px; }
\`\`\`
\`\`\`text answer
300
\`\`\`
> مع \`border-box\` العرض يشمل الحشوة والحد، فيبقى للمحتوى 250.
:::

:::exercise html بطاقة مضبوطة
للعنصر \`.card\`:

1. العرض الكلي 300 بكسل بالضبط، شاملًا كل شيء.
2. حشوة 24 بكسل من كل الجهات.
3. حد بسمك 2 بكسل.
4. في منتصف الصفحة أفقيًا (\`margin-inline: auto\`).
\`\`\`html starter
<div class="card">راوتر AX3000</div>
<style>
  .card {
    background: #e3f4ed;
  }
</style>
\`\`\`
\`\`\`html solution
<div class="card">راوتر AX3000</div>
<style>
  .card {
    box-sizing: border-box;
    width: 300px;
    padding: 24px;
    border: 2px solid teal;
    margin-inline: auto;
    background: #e3f4ed;
  }
</style>
\`\`\`
\`\`\`js check
test('العرض الكلي 300', () => equal($('.card').getBoundingClientRect().width, 300))
test('الحشوة 24', () => equal(css('.card', 'padding'), '24px'))
test('الحد 2', () => equal(css('.card', 'border-top-width'), '2px'))
test('في المنتصف', () => { const r = $('.card').getBoundingClientRect(); return Math.abs(r.left - (document.documentElement.clientWidth - r.right)) < 2 })
\`\`\`
:::
`;export{e as default};