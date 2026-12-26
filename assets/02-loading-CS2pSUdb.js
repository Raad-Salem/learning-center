var e=`---
title: التحميل الأول
summary: صور أخف وملفات أقل وترتيب صحيح، حتى يظهر المحتوى بسرعة.
minutes: 14
---
## الصور أولًا

هي غالبًا أثقل ما في الصفحة:

- صيغة AVIF أو WebP.
- الحجم المناسب للشاشة بـ \`srcset\`. لا ترسل صورة 4000 بكسل لبطاقة عرضها 300.
- \`loading="lazy"\` لما هو أسفل الشاشة فقط.
- صورة LCP بالعكس: \`fetchpriority="high"\` وبلا تأجيل.

## JavaScript

كل كيلوبايت منه يُنزّل، ثم يُفسّر، ثم يُنفّذ. قسّمه حسب الصفحة:

\`\`\`tsx
import { lazy, Suspense } from 'react';

const Reports = lazy(() => import('./pages/Reports'));

<Suspense fallback={<p>نحمّل التقرير…</p>}>
  <Reports />
</Suspense>
\`\`\`

مكتبة الرسوم البيانية لن تُنزّل إلا لمن يفتح التقارير. هذا الموقع يفعل نفس الشيء مع محرر الكود.

وقبل إضافة مكتبة اسأل: هل يكفي ما في المتصفح؟ \`Intl\` بدل مكتبة تواريخ، و\`fetch\` بدل \`axios\`.

## الخطوط

\`\`\`css
@font-face {
  font-family: 'Readex Pro';
  src: url('/fonts/readex.woff2') format('woff2');
  font-display: swap; /* اعرض النص بخط بديل حتى يصل */
}
\`\`\`

## الاتصال

- الضغط: Brotli أو gzip على الخادم للملفات النصية.
- CDN: نسخة من ملفاتك قريبة من الزائر.
- \`<link rel="preconnect" href="https://api.example.com">\` يبدأ الاتصال مبكرًا.

:::quiz
صورة الغلاف الكبيرة عليها \`loading="lazy"\`. ما أثر ذلك؟
- [ ] تسرّع LCP
- [x] تبطئ LCP، لأن تحميلها يبدأ متأخرًا
- [ ] لا أثر
> التأجيل لما لا يُرى أولًا. وصورة الغلاف أول ما يُرى.
:::

:::exercise html صفحة أخف
1. صورة الغلاف: أولوية عالية (\`fetchpriority="high"\`) وبلا تأجيل.
2. صور المعرض الثلاث: تحميل مؤجل.
3. كل الصور لها \`width\` و\`height\`.
4. سكربت الإحصاءات \`stats.js\` لا يوقف الصفحة.
\`\`\`html starter
<script src="stats.js"><\/script>
<img class="hero" loading="lazy" src="https://placehold.co/800x300/webp" alt="واجهة المتجر">
<div class="gallery">
  <img src="https://placehold.co/200x150/webp?text=1" alt="راوتر">
  <img src="https://placehold.co/200x150/webp?text=2" alt="سويتش">
  <img src="https://placehold.co/200x150/webp?text=3" alt="كابل">
</div>
\`\`\`
\`\`\`html solution
<script async src="stats.js"><\/script>
<img class="hero" fetchpriority="high" src="https://placehold.co/800x300/webp" alt="واجهة المتجر" width="800" height="300">
<div class="gallery">
  <img loading="lazy" src="https://placehold.co/200x150/webp?text=1" alt="راوتر" width="200" height="150">
  <img loading="lazy" src="https://placehold.co/200x150/webp?text=2" alt="سويتش" width="200" height="150">
  <img loading="lazy" src="https://placehold.co/200x150/webp?text=3" alt="كابل" width="200" height="150">
</div>
\`\`\`
\`\`\`js check
test('أولوية صورة الغلاف', () => $('.hero').getAttribute('fetchpriority') === 'high' && $('.hero').loading !== 'lazy')
test('صور المعرض مؤجلة', () => $$('.gallery img').length === 3 && $$('.gallery img').every(i => i.loading === 'lazy'))
test('كل الصور لها أبعاد', () => $$('img').every(i => i.hasAttribute('width') && i.hasAttribute('height')))
test('سكربت الإحصاءات لا يوقف الصفحة', () => { const s = $('script[src="stats.js"]'); return !!s && (s.async || s.defer) })
\`\`\`
:::
`;export{e as default};