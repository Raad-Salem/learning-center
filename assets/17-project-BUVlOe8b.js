var e=`---
title: مشروع: صفحة هبوط كاملة
summary: تجمع كل ما تعلمته في صفحة واحدة لشركة خدمات إنترنت.
minutes: 40
---
هذا مشروع لا شرح جديد فيه. اكتب الصفحة من الصفر، وتحقق كلما انتهيت من جزء. الشروط تخبرك بما ينقص.

الشكل سيبقى بسيطًا، والتنسيق في مسار CSS. المهم هنا بنية سليمة.

:::exercise html صفحة شركة الإنترنت
**الهيكل:** صفحة عربية كاملة مع \`title\` و\`viewport\` و\`description\`.

**المحتوى:**

1. \`<header>\` فيه \`<nav>\` بثلاثة روابط لأقسام داخل الصفحة.
2. \`<main>\` فيه \`<h1>\` واحد وثلاثة \`<section>\`، لكل قسم \`id\` و\`<h2>\`.
3. قسم الباقات: جدول فيه \`<caption>\` وصفّا بيانات على الأقل.
4. قسم الأسئلة: سؤالان بـ \`<details>\`.
5. قسم التواصل: نموذج فيه اسم وهاتف وباقة من \`<select>\`، وكلها مطلوبة ولها \`<label>\`.
6. صورة واحدة على الأقل لها \`alt\` وأبعاد.
7. \`<footer>\` فيه رابط هاتف \`tel:\`.
\`\`\`html starter
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
</head>
<body>
</body>
</html>
\`\`\`
\`\`\`html solution
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>إنترنت البيت السريع | شبكتي</title>
  <meta name="description" content="اشتراكات إنترنت منزلي بسرعات حتى 300 ميجابت مع تركيب مجاني.">
</head>
<body>
  <header>
    <nav aria-label="أقسام الصفحة">
      <a href="#plans">الباقات</a>
      <a href="#faq">أسئلة شائعة</a>
      <a href="#contact">اطلب الخدمة</a>
    </nav>
  </header>
  <main>
    <h1>إنترنت سريع لكل البيت</h1>
    <img src="https://placehold.co/800x300/webp?text=Home" alt="عائلة تشاهد فيلمًا في غرفة الجلوس" width="800" height="300">
    <section id="plans">
      <h2>الباقات</h2>
      <table>
        <caption>الأسعار الشهرية</caption>
        <thead>
          <tr><th scope="col">الباقة</th><th scope="col">السرعة</th><th scope="col">السعر</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">أساسية</th><td>100 Mbps</td><td>20</td></tr>
          <tr><th scope="row">عائلية</th><td>300 Mbps</td><td>30</td></tr>
        </tbody>
      </table>
    </section>
    <section id="faq">
      <h2>أسئلة شائعة</h2>
      <details><summary>كم يستغرق التركيب؟</summary><p>يومين على الأكثر.</p></details>
      <details><summary>هل يوجد التزام؟</summary><p>لا، يمكنك الإلغاء في أي شهر.</p></details>
    </section>
    <section id="contact">
      <h2>اطلب الخدمة</h2>
      <form action="/order" method="post">
        <p><label for="name">الاسم</label> <input id="name" name="name" required autocomplete="name"></p>
        <p><label for="phone">الهاتف</label> <input id="phone" name="phone" type="tel" required autocomplete="tel"></p>
        <p><label for="plan">الباقة</label>
          <select id="plan" name="plan" required>
            <option value="">اختر باقة</option>
            <option value="basic">أساسية</option>
            <option value="family">عائلية</option>
          </select>
        </p>
        <button>أرسل الطلب</button>
      </form>
    </section>
  </main>
  <footer>
    <p>للاستفسار: <a href="tel:+96260000000">اتصل بنا</a></p>
  </footer>
</body>
</html>
\`\`\`
\`\`\`js check
test('لغة واتجاه وعنوان ووصف و\`viewport\`', () => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl' && !!document.title && !!$('meta[name=description]')?.content && !!$('meta[name=viewport]'))
test('ثلاثة روابط تصل لأقسام موجودة', () => { const l = $$('header nav a'); return l.length >= 3 && l.every(a => a.getAttribute('href')?.[0] === '#' && document.getElementById(a.getAttribute('href').slice(1))) })
test('\`<h1>\` واحد داخل \`<main>\`', () => $$('h1').length === 1 && !!$('main h1'))
test('ثلاثة أقسام لكل منها \`id\` و\`<h2>\`', () => { const s = $$('main section'); return s.length >= 3 && s.every(x => x.id && x.querySelector('h2')) })
test('جدول الباقات بعنوان وصفّين', () => !!$('table caption') && $$('table tbody tr').length >= 2)
test('سؤالان بـ \`<details>\`', () => $$('details summary').length >= 2)
test('ثلاثة حقول مطلوبة ولها \`<label>\`', () => { const f = $$('form input, form select, form textarea').filter(i => i.required && i.name && i.labels.length); return f.length >= 3 && f.some(i => i.tagName === 'SELECT') && f.some(i => i.type === 'tel') })
test('كل صورة لها \`alt\` وأبعاد', () => $$('img').length > 0 && $$('img').every(i => i.alt.trim() && i.hasAttribute('width') && i.hasAttribute('height')))
test('رابط هاتف في \`<footer>\`', () => !!$('footer a[href^="tel:"]'))
\`\`\`
\`\`\`hint
ابدأ بالهيكل: \`<header>\` ثم \`<main>\` ثم \`<footer>\`، وتحقق. ثم أضف الأقسام واحدًا واحدًا.
\`\`\`
:::

بعد أن تنجح، انسخ الصفحة إلى ملف \`index.html\` على جهازك وافتحه في المتصفح. ثم انتقل إلى مسار CSS لتعطيها شكلًا.
`;export{e as default};