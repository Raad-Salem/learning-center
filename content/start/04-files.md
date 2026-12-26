---
title: الملفات والمجلدات
summary: كل مشروع مجلد فيه ملفات. كيف تسمّيها، وما هو الامتداد، وما هو المسار.
minutes: 10
---
الموقع الذي تراه هو في النهاية **مجلد فيه ملفات نصية**. لا شيء سحري فيها، ويمكنك فتحها بأي محرر نصوص.

```text
my-site/
  index.html
  about.html
  css/
    style.css
  images/
    logo.png
```

- `my-site` مجلد المشروع، وفيه كل شيء.
- `index.html` الصفحة الرئيسية. الخادم يبحث عن هذا الاسم أولًا.
- `css` و`images` مجلدان داخله، لترتيب الملفات.

## الامتداد

آخر الاسم بعد النقطة هو **الامتداد**، ويخبر البرامج بنوع الملف:

| الامتداد | نوع الملف |
|---|---|
| `.html` `.css` `.js` | كود صفحة الويب |
| `.py` | كود Python |
| `.json` | بيانات |
| `.md` | نص منسّق، مثل ملف README |
| `.png` `.jpg` `.svg` | صور |

:::warning Windows يخفي الامتداد
قد ترى الملف باسم `index` فقط، أو تحفظه بالخطأ باسم `index.html.txt`. في مستكشف الملفات افتح View ثم Show، وفعّل File name extensions.
:::

## الأسماء

استخدم حروفًا إنجليزية صغيرة، و`-` بدل المسافة: `my-page.html`. المسافات والحروف الكبيرة تعمل على جهازك أحيانًا، ثم تتعطل على الخادم، لأن معظم الخوادم تعتبر `Logo.png` و`logo.png` ملفين مختلفين.

## المسار

**المسار (path)** هو الطريق إلى الملف. العلامة `/` تعني «ادخل»، و`..` تعني «ارجع خطوة»:

| أنت في | تريد | المسار |
|---|---|---|
| `my-site` | الشعار | `images/logo.png` |
| `my-site/css` | الشعار | `../images/logo.png` |

معظم مشاكل «الصورة لا تظهر» سببها مسار خاطئ.

:::fill
أنت في ملف `my-site/index.html`، وتريد ملف التنسيق:
```html
<link rel="stylesheet" href="[[css/style.css|./css/style.css]]">
```
> من `my-site` تدخل إلى `css` ثم تصل إلى `style.css`.
:::

## تجوّل بنفسك

هذا جهاز وهمي عليه مشروع. اكتب أمرًا واضغط Enter. تحتاج أربعة أوامر فقط:

| الأمر | معناه |
|---|---|
| `ls` | ماذا يوجد هنا؟ |
| `cd css` | ادخل إلى المجلد `css` |
| `cd ..` | ارجع خطوة |
| `cat index.html` | اعرض ما في الملف |

:::exercise shell أين الملف؟
في الجهاز مجلد اسمه `my-site`، وفي أحد مجلداته الداخلية ملف اسمه `secret.txt`. ابحث عنه، واعرض محتواه بالأمر `cat`.
```bash setup
mkdir -p my-site/css my-site/images my-site/notes
echo "<h1>متجري</h1>" > my-site/index.html
echo "h1 { color: teal; }" > my-site/css/style.css
echo "صورة" > my-site/images/logo.png
echo "وجدتني! أنت الآن تعرف التنقل بين المجلدات." > my-site/notes/secret.txt
```
```bash solution
cd my-site
ls
cd notes
cat secret.txt
```
```js check
test('دخلت إلى مجلد بالأمر `cd`', () => used('cd'))
test('نظرت حولك بالأمر `ls`', () => used('ls'))
test('عرضت `secret.txt` بالأمر `cat`', () => history.some((line) => /^cat\s.*secret\.txt/.test(line)))
```
```hint
ابدأ بـ `cd my-site` ثم `ls`. سترى ثلاثة مجلدات. ادخل كل واحد وانظر ما فيه.
```
```hint
الملف في مجلد الملاحظات: `cd notes` ثم `ls`.
```
:::
