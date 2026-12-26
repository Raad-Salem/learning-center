var e=`---
title: SEO لتطبيقات React
summary: لماذا قد يرى الزاحف صفحة فارغة، وأي طريقة عرض تختار.
minutes: 14
---
تطبيق Vite العادي يرسل هذا لكل رابط:

\`\`\`html
<body><div id="root"></div><script type="module" src="/assets/index.js"><\/script></body>
\`\`\`

المحتوى يُرسم في المتصفح. Google يشغّل JavaScript، لكن متأخرًا وليس دائمًا. أما معظم المحركات الأخرى، ومعاينة الروابط في واتساب، وكثير من أدوات الذكاء الاصطناعي، فتقرأ HTML الأول فقط: صفحة فارغة.

| الطريقة | متى يُبنى HTML | تناسب |
|---|---|---|
| **CSR** | في المتصفح | لوحات التحكم وما خلف تسجيل الدخول |
| **SSG** أو prerender | عند البناء | مدونة، صفحات خدمات، منتجات قليلة التغير |
| **SSR** | عند كل طلب | محتوى متغير يجب أن يُفهرس |

## في كل صفحة

- \`title\` و\`description\` و\`canonical\` خاصة بها. في React 19 تكتب \`<title>\` داخل المكوّن فينتقل إلى \`<head>\`.
- روابط \`<a href>\` حقيقية. الزاحف لا يضغط على \`<div onClick>\`.
- صفحة غير موجودة تعيد الحالة **404** فعلًا. إذا أعاد الخادم 200 مع "غير موجود" فاسمها soft 404.

## كيف تفحص ما يراه الزاحف؟

\`\`\`text
curl -s https://example.com/products/ax3000 | grep "<h1"
\`\`\`

إذا لم يظهر العنوان، فمحتواك يعتمد على JavaScript.

:::quiz
لوحة تحكم للموظفين خلف تسجيل الدخول. هل تحتاج SSR من أجل SEO؟
- [ ] نعم دائمًا
- [x] لا، فلا يجب أن تظهر في البحث أصلًا
- [ ] نعم إذا كانت بطيئة
> اختر طريقة العرض حسب حاجة الصفحة. CSR مناسبة هنا وأبسط.
:::

:::quiz
شاركت رابط منتج في واتساب، فظهر عنوان الموقع العام بدل اسم المنتج. لماذا؟
- [ ] واتساب بطيء
- [x] وسوم \`og:\` تُضاف بـ JavaScript بعد التحميل، وواتساب يقرأ HTML الأول فقط
- [ ] الصورة كبيرة
> الحل prerender أو SSR حتى تكون الوسوم في الرد الأول.
:::

:::exercise react صفحة منتج بعنوانها
المكوّن \`ProductPage\` يستلم \`product\`:

1. \`<title>\` نصه \`اسم المنتج | متجر الشبكات\`.
2. \`<meta name="description">\` من \`product.summary\`.
3. \`<link rel="canonical">\` إلى \`https://example.com/products/\` ثم \`slug\`.
4. "كل المنتجات" رابط حقيقي إلى \`/products\` لا \`div\`.

React 19 ينقل الوسوم الثلاثة إلى \`<head>\` وحده.
\`\`\`react starter
const product = { slug: 'ax3000', name: 'راوتر AX3000', summary: 'راوتر Wi-Fi 6 يغطي 150 مترًا.' };

function ProductPage({ product }) {
  return (
    <main>
      <h1>{product.name}</h1>
      <div onClick={() => {}}>كل المنتجات</div>
    </main>
  );
}

export default function App() {
  return <ProductPage product={product} />;
}
\`\`\`
\`\`\`react solution
const product = { slug: 'ax3000', name: 'راوتر AX3000', summary: 'راوتر Wi-Fi 6 يغطي 150 مترًا.' };

function ProductPage({ product }) {
  return (
    <main>
      <title>{\`\${product.name} | متجر الشبكات\`}</title>
      <meta name="description" content={product.summary} />
      <link rel="canonical" href={\`https://example.com/products/\${product.slug}\`} />
      <h1>{product.name}</h1>
      <a href="/products">كل المنتجات</a>
    </main>
  );
}

export default function App() {
  return <ProductPage product={product} />;
}
\`\`\`
\`\`\`js check
test('العنوان', () => equal(document.title, 'راوتر AX3000 | متجر الشبكات'))
test('الوصف داخل \`<head>\`', () => equal($('head meta[name=description]')?.content, 'راوتر Wi-Fi 6 يغطي 150 مترًا.'))
test('الرابط الأصلي', () => equal($('link[rel=canonical]')?.getAttribute('href'), 'https://example.com/products/ax3000'))
test('رابط حقيقي', () => $$('a').some(a => a.getAttribute('href') === '/products' && text(a) === 'كل المنتجات'))
\`\`\`
\`\`\`hint
اكتب العنوان كنص واحد: \`\` {\`\${product.name} | ...\`} \`\`، لأن \`<title>\` تتوقع نصًا واحدًا.
\`\`\`
:::
`;export{e as default};