---
title: صفحات الويب
summary: تحديات HTML وCSS وأول JavaScript في الصفحة.
minutes: 40
---
## أول خطوة

:::exercise html بطاقة كتاب
اعرض كتابًا تحبه: اسمه في `<h2>`، واسم الكاتب في فقرة `<p>`، ورابطًا `<a>` نصه `اقرأ المزيد`. ضع كل ذلك داخل `<article>`.
```html starter
<article>

</article>
```
```html solution
<article>
  <h2>كليلة ودمنة</h2>
  <p>ابن المقفع</p>
  <a href="https://example.com/book">اقرأ المزيد</a>
</article>
```
```js check
test('العنوان `<h2>` داخل `<article>`', () => !!$('article h2') && text('article h2').length > 0)
test('الكاتب في فقرة', () => !!$('article p') && text('article p').length > 0)
test('الرابط نصه: اقرأ المزيد', () => equal(text('article a'), 'اقرأ المزيد'))
test('الرابط له عنوان في `href`', () => ($('article a').getAttribute('href') ?? '').length > 0)
```
```hint
الرابط يُكتب هكذا: `<a href="https://example.com">النص</a>`.
```
:::

:::exercise html أصلح الصفحة
في هذه الصفحة ثلاثة أخطاء: وسم لم يُغلق، ووسم اسمه مكتوب خطأ، ولون لا يعرفه المتصفح. الموقع يعطيك ملاحظات تحت النتيجة.
```html starter
<h1>وصفة اليوم<h1>
<buton>احفظ الوصفة</buton>

<style>
  h1 {
    color: gren;
  }
</style>
```
```html solution
<h1>وصفة اليوم</h1>
<button>احفظ الوصفة</button>

<style>
  h1 {
    color: green;
  }
</style>
```
```js check
test('عنوان واحد نصه: وصفة اليوم', () => $$('h1').length === 1 && text('h1') === 'وصفة اليوم')
test('الزر عنصر `<button>` حقيقي', () => !!$('button') && equal(text('button'), 'احفظ الوصفة'))
test('لون العنوان أخضر', () => equal(css('h1', 'color'), 'rgb(0, 128, 0)'))
```
:::

:::exercise html قائمة التسوق
اكتب قائمة مرقّمة `<ol>` فيها أربعة أشياء على الأقل تريد شراءها، واجعل الأول منها مهمًا بـ `<strong>`.
```html starter
<h1>قائمة التسوق</h1>

```
```html solution
<h1>قائمة التسوق</h1>
<ol>
  <li><strong>خبز</strong></li>
  <li>حليب</li>
  <li>طماطم</li>
  <li>جبنة</li>
</ol>
```
```js check
test('القائمة مرقّمة', () => !!$('ol'))
test('فيها أربعة عناصر على الأقل', () => $$('ol > li').length >= 4)
test('كل عنصر فيه نص', () => $$('ol > li').every((li) => li.textContent.trim()))
test('العنصر الأول مهم', () => !!$('ol > li:first-child strong'))
```
:::

## تمرّن

:::exercise html زر جميل
حوّل هذا الزر العادي بـ CSS فقط:

1. خلفيته `teal` ونصه أبيض.
2. بلا إطار: `border: none`.
3. حوافه دائرية، بمقدار `12px` على الأقل.
4. حوله مسافة داخلية، بمقدار `10px` على الأقل من كل جهة.
```html starter
<button>اطلب الآن</button>

<style>
  button {

  }
</style>
```
```html solution
<button>اطلب الآن</button>

<style>
  button {
    background: teal;
    color: white;
    border: none;
    border-radius: 12px;
    padding: 12px 24px;
  }
</style>
```
```js check
test('الخلفية `teal`', () => equal(css('button', 'background-color'), 'rgb(0, 128, 128)'))
test('النص أبيض', () => equal(css('button', 'color'), 'rgb(255, 255, 255)'))
test('بلا إطار', () => equal(css('button', 'border-top-style'), 'none'))
test('الحواف دائرية', () => parseFloat(css('button', 'border-top-left-radius')) >= 12)
test('مسافة داخلية كافية', () => ['top', 'right', 'bottom', 'left'].every((side) => parseFloat(css('button', `padding-${side}`)) >= 10))
```
:::

:::exercise html ثلاث بطاقات بجانب بعضها
ضع البطاقات الثلاث في صف واحد بـ Flexbox، وبينها فراغ `16px`، وكلها بالعرض نفسه.
```html starter
<div class="cards">
  <div class="card">قهوة</div>
  <div class="card">شاي</div>
  <div class="card">عصير برتقال طازج</div>
</div>

<style>
  .card {
    background: wheat;
    padding: 16px;
  }
</style>
```
```html solution
<div class="cards">
  <div class="card">قهوة</div>
  <div class="card">شاي</div>
  <div class="card">عصير برتقال طازج</div>
</div>

<style>
  .cards {
    display: flex;
    gap: 16px;
  }
  .card {
    flex: 1;
    background: wheat;
    padding: 16px;
  }
</style>
```
```js check
const boxes = () => $$('.card').map((card) => card.getBoundingClientRect())
test('البطاقات في صف واحد', () => boxes().length === 3 && new Set(boxes().map((b) => Math.round(b.top))).size === 1)
test('بينها 16px', () => { const [a, b] = boxes().sort((x, y) => x.left - y.left); return equal(Math.round(b.left - a.right), 16) })
test('العرض متساوٍ', () => { const w = boxes().map((b) => b.width); return Math.max(...w) - Math.min(...w) < 1.5 })
```
```hint
الخاصية `display: flex` توضع على الصندوق الأب `.cards`، لا على البطاقات.
```
```hint
لتتساوى البطاقات في العرض: `flex: 1` على `.card`.
```
:::

## أصعب قليلًا

:::exercise html مفتاح الإضاءة
عند الضغط على الزر:

1. يأخذ `<body>` الصنف `dark`، ويصير نص الزر `أضئ النور`.
2. وعند الضغط مرة ثانية يُزال الصنف، ويعود النص `أطفئ النور`.
```html starter
<button>أطفئ النور</button>

<style>
  body.dark {
    background: black;
  }
</style>

<script>
  const button = document.querySelector('button');

</script>
```
```html solution
<button>أطفئ النور</button>

<style>
  body.dark {
    background: black;
  }
</style>

<script>
  const button = document.querySelector('button');

  button.addEventListener('click', () => {
    const dark = document.body.classList.toggle('dark');
    button.textContent = dark ? 'أضئ النور' : 'أطفئ النور';
  });
</script>
```
```js check
test('الضغطة الأولى تطفئ النور', async () => { await click('button'); return document.body.classList.contains('dark') && equal(text('button'), 'أضئ النور') })
test('الضغطة الثانية تعيده', async () => { await click('button'); return !document.body.classList.contains('dark') && equal(text('button'), 'أطفئ النور') })
test('الثالثة تطفئه من جديد', async () => { await click('button'); return document.body.classList.contains('dark') })
```
```hint
`document.body.classList.toggle('dark')` يضيف الصنف إن غاب، ويزيله إن وُجد، ويرجع `true` إن أضافه.
```
:::
