---
title: البنية الدلالية
summary: عناصر تقول ما وظيفة كل جزء من الصفحة، بدل صناديق div متشابهة.
minutes: 14
---
يمكن بناء أي صفحة من `<div>` فقط، لكن المتصفح وقارئ الشاشة ومحرك البحث لن يعرفوا أين القائمة وأين المحتوى. العناصر الدلالية تخبرهم.

```html
<body>
  <header>الشعار والقائمة</header>
  <nav>روابط التنقل</nav>
  <main>
    <article>محتوى يُفهم وحده لو نُشر في مكان آخر</article>
    <section>قسم من الصفحة له عنوان</section>
    <aside>محتوى جانبي مرتبط</aside>
  </main>
  <footer>الحقوق والتواصل</footer>
</body>
```

- `<main>`: واحد فقط في الصفحة، ولا يحتوي ما يتكرر في كل الصفحات.
- `<article>`: مقال، تعليق، بطاقة منتج.
- `<section>`: قسم له عنوان. إذا لم يكن له عنوان مناسب، فغالبًا تريد `<div>`.
- `<header>` و`<footer>`: للصفحة كلها، أو لمقال داخلها.
- `<nav>`: لمجموعات الروابط الرئيسية، لا لكل رابطين.
- `<div>` و`<span>`: بلا معنى، للتنسيق فقط. الأول كتلة والثاني داخل السطر.

:::quiz
صفحة أخبار فيها عشرة أخبار، لكل خبر عنوان ونص وتاريخ. ما العنصر الأنسب لكل خبر؟
- [ ] `<section>`
- [ ] `<div class="news">`
- [x] `<article>`
- [ ] `<main>`
> الخبر يُفهم وحده لو أُخذ خارج الصفحة، وهذا تعريف `<article>`.
:::

:::exercise html من div إلى معنى
هذه الصفحة كلها `<div>`. استبدل كل واحد بالعنصر المناسب لوظيفته، واترك النصوص كما هي.
```html starter
<div class="header">
  <h1>مدوّنة الشبكات</h1>
  <div class="nav">
    <a href="/">الرئيسية</a>
    <a href="/about">من نحن</a>
  </div>
</div>
<div class="main">
  <div class="post">
    <h2>ما هو VLAN؟</h2>
    <p>طريقة لتقسيم الشبكة.</p>
  </div>
  <div class="sidebar">
    <h2>مقالات قريبة</h2>
  </div>
</div>
<div class="footer">جميع الحقوق محفوظة</div>
```
```html solution
<header>
  <h1>مدوّنة الشبكات</h1>
  <nav>
    <a href="/">الرئيسية</a>
    <a href="/about">من نحن</a>
  </nav>
</header>
<main>
  <article>
    <h2>ما هو VLAN؟</h2>
    <p>طريقة لتقسيم الشبكة.</p>
  </article>
  <aside>
    <h2>مقالات قريبة</h2>
  </aside>
</main>
<footer>جميع الحقوق محفوظة</footer>
```
```js check
test('`<header>` فيه عنوان الصفحة', () => !!$('body > header h1'))
test('الروابط داخل `<nav>`', () => $$('header nav a').length === 2)
test('`<main>` واحد فقط', () => $$('main').length === 1)
test('المقال داخل `<article>`', () => text('main article h2') === 'ما هو VLAN؟')
test('المحتوى الجانبي داخل `<aside>`', () => !!$('aside h2'))
test('`<footer>` في نهاية الصفحة', () => !!$('body > footer'))
test('لم يبق أي `<div>`', () => $$('div').length === 0)
```
```hint
أسماء الـ class تدلك على العنصر: `header` يصبح `<header>`، و`sidebar` يصبح `<aside>`.
```
:::
