---
title: الروابط
summary: الانتقال بين الصفحات والأقسام، وفتح الهاتف والبريد، والفرق بين الرابط والزر.
minutes: 14
---
الرابط عنصر `<a>` مع `href`. القيمة تحدد إلى أين يذهب:

| القيمة | تذهب إلى |
|---|---|
| `https://example.com/about` | موقع آخر، عنوان كامل |
| `/about` | صفحة تبدأ من جذر موقعك |
| `about` أو `../about` | صفحة نسبةً إلى مكانك الحالي |
| `#prices` | عنصر في نفس الصفحة له `id="prices"` |
| `mailto:info@example.com` | برنامج البريد |
| `tel:+96260000000` | الاتصال من الهاتف |

```html live
<nav>
  <a href="#prices">الأسعار</a>
  <a href="tel:+96260000000">اتصل بنا</a>
</nav>
<p style="height: 300px">انزل للأسفل، أو اضغط "الأسعار".</p>
<h2 id="prices">الأسعار</h2>
<p>تبدأ من 10 دنانير.</p>
```

## نص الرابط

اكتب نصًا يوضح الوجهة وحده. قارئ الشاشة يستطيع عرض قائمة بكل الروابط، وقائمة من عشر "اضغط هنا" لا تفيد أحدًا.

```html
<!-- ضعيف -->
<a href="/pricing">اضغط هنا</a> لمعرفة الأسعار
<!-- أوضح -->
اطّلع على <a href="/pricing">أسعار الاشتراكات</a>
```

## فتح نافذة جديدة

`target="_blank"` يفتح تبويبًا جديدًا. استخدمه عندما يضيع عمل الزائر لو ترك الصفحة، مثل رابط شروط داخل نموذج. المتصفحات الحديثة تضيف حماية `noopener` تلقائيًا، وإضافة `rel="noopener"` بنفسك تغطي القديمة.

:::note رابط أم زر؟
إذا كان الضغط **ينقل** إلى عنوان، فهو `<a>`. إذا كان **ينفّذ** شيئًا في الصفحة، مثل حفظ أو فتح قائمة، فهو `<button>`. الاختيار الصحيح يعطيك لوحة المفاتيح والزر الأيمن وفتح تبويب جديد مجانًا.
:::

:::quiz
زر يحذف منتجًا من السلة بدون تغيير الصفحة. ما العنصر المناسب؟
- [ ] `<a href="#">`
- [x] `<button type="button">`
- [ ] `<div onclick="...">`
- [ ] `<a>` بدون `href`
> الحذف فعل وليس انتقالًا. و`<div>` لا يصله مستخدم لوحة المفاتيح أصلًا.
:::

:::exercise html قائمة تنقّل
داخل `<nav>`، اكتب أربعة روابط:

1. "الرئيسية" إلى `/`
2. "الخدمات" إلى القسم الموجود في الصفحة
3. "راسلنا" إلى البريد `info@example.com`
4. "موقع الشريك" إلى `https://example.com`، ويفتح في تبويب جديد

لا تنسَ أن رابط الخدمات يحتاج `id` على القسم.
```html starter
<nav>
</nav>

<section>
  <h2>خدماتنا</h2>
</section>
```
```html solution
<nav>
  <a href="/">الرئيسية</a>
  <a href="#services">الخدمات</a>
  <a href="mailto:info@example.com">راسلنا</a>
  <a href="https://example.com" target="_blank" rel="noopener">موقع الشريك</a>
</nav>

<section id="services">
  <h2>خدماتنا</h2>
</section>
```
```js check
const link = (name) => $$('nav a').find(a => text(a) === name)
test('الرئيسية تذهب إلى `/`', () => link('الرئيسية')?.getAttribute('href') === '/')
test('الخدمات تشير إلى `id` موجود', () => { const href = link('الخدمات')?.getAttribute('href') ?? ''; return href.length > 1 && href[0] === '#' && !!document.getElementById(href.slice(1)) })
test('راسلنا يفتح البريد', () => link('راسلنا')?.getAttribute('href') === 'mailto:info@example.com')
test('موقع الشريك في تبويب جديد', () => link('موقع الشريك')?.getAttribute('href')?.startsWith('https://example.com') && link('موقع الشريك').target === '_blank')
```
```hint
أعطِ `<section>` خاصية `id="services"`، ثم اكتب `href="#services"` في الرابط.
```
:::

:::project
في React Router تكتب `<Link to="/about">`، وهو يرسم `<a href="/about">` حقيقيًا لكنه يبدّل الصفحة بدون إعادة تحميل. أما الروابط الخارجية و`tel:` و`mailto:` فتبقى `<a>` عادية.
:::
