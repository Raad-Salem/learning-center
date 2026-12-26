var e=`---
title: قِس قبل أن تحسّن
summary: ثلاثة أرقام تصف تجربة الزائر، وأين تجدها.
minutes: 12
---
**Core Web Vitals** ثلاثة أسئلة:

| المقياس | السؤال | الجيد |
|---|---|---|
| **LCP** | متى ظهر أكبر عنصر؟ | حتى 2.5 ثانية |
| **INP** | كم تتأخر الصفحة في الاستجابة للضغط؟ | حتى 200 جزء من الألف |
| **CLS** | كم قفز المحتوى أثناء التحميل؟ | حتى 0.1 |

## مختبر أم واقع؟

- **Lighthouse** في أدوات المطوّر: تجربة واحدة على جهازك. مفيدة لاكتشاف السبب.
- **بيانات الزوار** في PageSpeed Insights وSearch Console: ما يحدث فعلًا على هواتف الناس. مفيدة لتعرف هل توجد مشكلة.

افتح DevTools ثم Network، واختر Slow 4G، وأعد التحميل. هذا أقرب لتجربة كثير من زوارك.

## الترتيب الصحيح

1. قِس وحدد المقياس الأسوأ.
2. ابحث عن **سببه** الأكبر.
3. غيّر شيئًا واحدًا.
4. قِس ثانية.

:::quiz
النص يقفز للأسفل عندما تصل الصورة. أي مقياس يتأثر؟
- [ ] LCP
- [ ] INP
- [x] CLS
> الحل كتابة \`width\` و\`height\` ليُحجز المكان مسبقًا.
:::

:::quiz
ضغط زر "فلترة" يجمّد الصفحة نصف ثانية. أي مقياس؟
- [ ] LCP
- [x] INP
- [ ] CLS
> المتصفح مشغول بـ JavaScript طويل، فلا يستطيع رسم الاستجابة.
:::

:::exercise js قِس سرعة دالتين
اكتب \`measure(run)\`: تشغّل الدالة وتعيد المدة بأجزاء الألف من الثانية باستخدام \`performance.now()\`. ثم خزّن في \`faster\` اسم الأسرع: \`'includes'\` أو \`'set'\`.
\`\`\`js starter
const ids = Array.from({ length: 4000 }, (_, i) => i);
const wanted = Array.from({ length: 4000 }, (_, i) => i * 2);

const withIncludes = () => wanted.filter((id) => ids.includes(id)).length;
const withSet = () => {
  const lookup = new Set(ids);
  return wanted.filter((id) => lookup.has(id)).length;
};

function measure(run) {

}

let faster;
\`\`\`
\`\`\`js solution
const ids = Array.from({ length: 4000 }, (_, i) => i);
const wanted = Array.from({ length: 4000 }, (_, i) => i * 2);

const withIncludes = () => wanted.filter((id) => ids.includes(id)).length;
const withSet = () => {
  const lookup = new Set(ids);
  return wanted.filter((id) => lookup.has(id)).length;
};

function measure(run) {
  const start = performance.now();
  run();
  return performance.now() - start;
}

const slow = measure(withIncludes);
const quick = measure(withSet);
console.log(slow.toFixed(1), quick.toFixed(1));
let faster = quick < slow ? 'set' : 'includes';
\`\`\`
\`\`\`js check
test('\`measure\` تعيد مدة معقولة', () => { const t = measure(() => { const end = performance.now() + 20; while (performance.now() < end); }); return (t >= 19 && t < 200) || 'النتيجة ' + t })
test('الأسرع هو \`Set\`', () => equal(faster, 'set'))
\`\`\`
\`\`\`hint
\`includes\` تمر على القائمة كلها لكل عنصر، أي ملايين المقارنات. و\`Set\` تجد القيمة مباشرة.
\`\`\`
:::
`;export{e as default};