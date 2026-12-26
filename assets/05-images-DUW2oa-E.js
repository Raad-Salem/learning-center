var e=`---
title: الصور
summary: وصف الصور لمن لا يراها، ومنع قفز الصفحة، وإرسال الحجم المناسب لكل شاشة.
minutes: 16
---
\`\`\`html
<img src="/router.webp" alt="راوتر أبيض بأربعة هوائيات" width="800" height="600">
\`\`\`

## النص البديل alt

يُقرأ لمن لا يرى الصورة، ويظهر إذا فشل تحميلها. اكتب ما **تنقله** الصورة في سياقها:

- صورة منتج: "راوتر أبيض بأربعة هوائيات".
- صورة داخل رابط: وجهة الرابط، مثل "الصفحة الرئيسية".
- صورة زينة فقط: \`alt=""\` فارغ، فيتجاهلها قارئ الشاشة.

لا تحذف \`alt\` كليًا، فبعض القارئات ستنطق اسم الملف. ولا تبدأ بـ "صورة لـ"، لأن القارئ يقولها أصلًا.

## العرض والارتفاع

اكتب \`width\` و\`height\` بأبعاد الصورة الحقيقية. منهما يعرف المتصفح النسبة ويحجز المكان قبل وصول الصورة، فلا يقفز النص. بعدها اجعلها مرنة في CSS:

\`\`\`css
img { max-width: 100%; height: auto; }
\`\`\`

## التحميل المؤجل

\`loading="lazy"\` يؤخر تحميل الصورة حتى يقترب منها الزائر. استخدمه للصور في أسفل الصفحة، لا للصورة الكبيرة في أولها، لأنك ستبطئ ظهورها.

## حجم مناسب لكل شاشة

\`\`\`html
<img
  src="/office-800.webp"
  srcset="/office-400.webp 400w, /office-800.webp 800w, /office-1600.webp 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="فريق العمل في المكتب" width="1600" height="900">
\`\`\`

\`srcset\` يعدّد النسخ وعرض كل واحدة. \`sizes\` يقول كم ستأخذ الصورة من الشاشة. والمتصفح يختار أصغر نسخة تكفي.

إذا أردت **صورة مختلفة** أو صيغة مختلفة، استخدم \`<picture>\`:

\`\`\`html
<picture>
  <source srcset="/hero.avif" type="image/avif">
  <source srcset="/hero.webp" type="image/webp">
  <img src="/hero.jpg" alt="أبراج عمّان مساءً" width="1200" height="600">
</picture>
\`\`\`

## صورة مع شرح

\`\`\`html live
<figure>
  <svg viewBox="0 0 200 100" width="200" height="100" role="img" aria-label="رسم خط يصعد">
    <polyline points="10,90 60,60 110,70 190,15" fill="none" stroke="#1d63c9" stroke-width="5" />
  </svg>
  <figcaption>عدد المشتركين خلال السنة</figcaption>
</figure>
\`\`\`

:::quiz
خط متموّج للزينة بين قسمين. ما قيمة \`alt\` الصحيحة؟
- [ ] \`alt="خط متموج"\`
- [x] \`alt=""\`
- [ ] لا نكتب \`alt\`
- [ ] \`alt="صورة"\`
> الصورة لا تنقل معلومة، فالقيمة الفارغة تقول لقارئ الشاشة أن يتجاوزها.
:::

:::exercise html بطاقة منتج
حوّل الصورة إلى نسخة سليمة:

1. أضف وصفًا مناسبًا في \`alt\`.
2. أضف \`width="600"\` و\`height="400"\`.
3. اجعل تحميلها مؤجلًا.
4. ضعها داخل \`<figure>\` مع \`<figcaption>\` فيه اسم المنتج.
\`\`\`html starter
<img src="https://placehold.co/600x400/webp?text=Switch">
\`\`\`
\`\`\`html solution
<figure>
  <img
    src="https://placehold.co/600x400/webp?text=Switch"
    alt="سويتش شبكة أسود بثمانية منافذ"
    width="600"
    height="400"
    loading="lazy"
  >
  <figcaption>سويتش 8 منافذ</figcaption>
</figure>
\`\`\`
\`\`\`js check
test('\`alt\` يصف الصورة', () => ($('img')?.alt.trim().length ?? 0) >= 5 || 'اكتب وصفًا أوضح في alt')
test('الأبعاد مكتوبة', () => $('img').getAttribute('width') === '600' && $('img').getAttribute('height') === '400')
test('التحميل مؤجل', () => $('img').loading === 'lazy')
test('الصورة داخل \`<figure>\` مع \`<figcaption>\`', () => !!$('figure img') && text('figure figcaption').length > 0)
\`\`\`
\`\`\`hint
\`<figcaption>\` تأتي داخل \`<figure>\`، قبل الصورة أو بعدها.
\`\`\`
:::
`;export{e as default};