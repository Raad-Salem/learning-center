var e=`---
title: البيانات المنظمة
summary: وصف المنتج والمقال بلغة تفهمها الآلة، فتظهر النتيجة بسعر وصورة.
minutes: 12
---
محرك البحث يستنتج أن 89 هو السعر. مع **JSON-LD** تقولها أنت صراحة، بمفردات من \`schema.org\`:

\`\`\`html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "راوتر AX3000",
  "image": "https://example.com/ax3000.jpg",
  "description": "راوتر Wi-Fi 6 للبيت",
  "offers": {
    "@type": "Offer",
    "price": "89.00",
    "priceCurrency": "JOD",
    "availability": "https://schema.org/InStock"
  }
}
<\/script>
\`\`\`

أنواع مفيدة: \`Product\` و\`Article\` و\`BreadcrumbList\` و\`Organization\` و\`LocalBusiness\` و\`Event\`.

- ما تكتبه هنا يجب أن يكون ظاهرًا في الصفحة. تقييم وهمي قد يسبب عقوبة.
- وجوده يجعلك **مؤهلًا** لنتيجة مميزة، ولا يضمنها.
- افحصه بأداة Rich Results Test.

:::quiz
كتبت في JSON-LD تقييم 4.9 من 200 شخص، ولا توجد تقييمات في الصفحة. ما النتيجة؟
- [ ] نجوم في النتائج دائمًا
- [x] مخالفة للإرشادات، وقد تفقد النتائج المميزة
- [ ] لا شيء، لأن أحدًا لا يقرأه
> البيانات المنظمة تصف الصفحة ولا تضيف إليها ما ليس فيها.
:::

:::exercise html بيانات مقال
أضف JSON-LD لمقال من نوع \`Article\` فيه:

- \`headline\` يطابق نص \`<h1>\`.
- \`datePublished\` بصيغة \`YYYY-MM-DD\`.
- \`author\` من نوع \`Person\` وله \`name\`.
\`\`\`html starter
<h1>كيف تقوّي إشارة الواي فاي؟</h1>
<p>كتبته ليلى أحمد في 15 كانون الثاني 2026.</p>
\`\`\`
\`\`\`html solution
<h1>كيف تقوّي إشارة الواي فاي؟</h1>
<p>كتبته ليلى أحمد في 15 كانون الثاني 2026.</p>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "كيف تقوّي إشارة الواي فاي؟",
  "datePublished": "2026-01-15",
  "author": { "@type": "Person", "name": "ليلى أحمد" }
}
<\/script>
\`\`\`
\`\`\`js check
const data = () => { const s = $('script[type="application/ld+json"]'); if (!s) throw new Error('لا يوجد script من نوع application/ld+json'); return JSON.parse(s.textContent) }
test('JSON سليم والسياق صحيح', () => /^https?:\\/\\/schema\\.org\\/?$/.test(data()['@context']))
test('النوع \`Article\`', () => equal(data()['@type'], 'Article'))
test('العنوان يطابق الصفحة', () => equal(data().headline, text('h1')))
test('تاريخ النشر', () => equal(data().datePublished, '2026-01-15'))
test('الكاتب شخص له اسم ظاهر في الصفحة', () => data().author['@type'] === 'Person' && text('p').includes(data().author.name))
\`\`\`
:::
`;export{e as default};