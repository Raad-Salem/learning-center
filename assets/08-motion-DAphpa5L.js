var e=`---
title: الحركة والانتقال
summary: انتقالات ناعمة تخدم المعنى، وبلا بطء.
minutes: 11
---
\`\`\`html live
<button>مرّر فوقي</button>
<div class="spinner" role="status" aria-label="تحميل"></div>
<style>
  button {
    padding: 10px 24px; background: teal; color: white; border: 0;
    transition: transform 0.2s ease, background 0.2s;
  }
  button:hover { transform: translateY(-3px); background: #0b5a5a; }

  .spinner {
    width: 32px; height: 32px; margin-top: 20px;
    border: 4px solid #ccc; border-top-color: teal; border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 3s; } }
</style>
\`\`\`

- \`transition\`: من حالة إلى حالة، عند حدث مثل hover. تُكتب على الحالة **الأساسية** لتعمل ذهابًا وإيابًا.
- \`animation\` مع \`@keyframes\`: حركة تعمل وحدها أو تتكرر.

## السرعة

حرّك \`transform\` و\`opacity\` فقط قدر الإمكان، لأن كرت الشاشة ينفذهما. تحريك \`width\` أو \`top\` يجبر المتصفح على إعادة حساب مكان كل شيء في كل إطار.

المدة المناسبة للواجهات بين 150 و300 جزء من الألف من الثانية. الأطول يبدو بطيئًا.

:::quiz
قائمة جانبية تنزلق إلى الشاشة. أي طريقة أنعم؟
- [ ] تغيير \`left\` من \`-300px\` إلى \`0\`
- [x] تغيير \`transform\` من \`translateX(-100%)\` إلى \`none\`
- [ ] تغيير \`margin-left\`
> \`transform\` لا تغيّر تخطيط بقية الصفحة.
:::

:::exercise html زر يستجيب
1. انتقال على \`transform\` مدته 0.2 ثانية على الزر.
2. عند \`:hover\` أو \`:focus-visible\` يكبر إلى 1.05.
3. عند \`prefers-reduced-motion: reduce\` لا يوجد انتقال.
\`\`\`html starter
<button>اطلب الآن</button>
<style>
  button { padding: 12px 28px; }

</style>
\`\`\`
\`\`\`html solution
<button>اطلب الآن</button>
<style>
  button { padding: 12px 28px; transition: transform 0.2s; }
  button:hover, button:focus-visible { transform: scale(1.05); }
  @media (prefers-reduced-motion: reduce) {
    button { transition: none; }
  }
</style>
\`\`\`
\`\`\`js check
const rules = [...document.styleSheets].flatMap(s => [...s.cssRules])
const plain = rules.filter(r => r.selectorText)
const reduced = rules.filter(r => r.media?.mediaText.includes('prefers-reduced-motion'))
test('انتقال \`transform\` مدته 0.2 ثانية', () => plain.some(r => r.selectorText === 'button' && r.style.transitionProperty.includes('transform') && ['0.2s', '200ms'].includes(r.style.transitionDuration)))
test('يكبر عند المرور', () => plain.some(r => r.selectorText.includes(':hover') && (r.style.transform.includes('1.05') || r.style.scale.includes('1.05'))))
test('ويكبر عند التركيز بلوحة المفاتيح', () => plain.some(r => r.selectorText.includes(':focus-visible')))
test('يحترم تقليل الحركة', () => reduced.some(m => [...m.cssRules].some(r => /none|0s/.test(r.style.transition + r.style.transitionDuration + r.style.transitionProperty))))
\`\`\`
:::
`;export{e as default};