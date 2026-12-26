---
title: ارفع مشروعك إلى GitHub
summary: اربط مستودعك بموقع GitHub، وارفع عملك، وخذ نسخة من مشروع غيرك.
minutes: 12
---
مستودعك حتى الآن على جهازك وحده. إن تعطل الجهاز ضاع. **GitHub** يحفظ نسخة منه على الإنترنت، وتستطيع أن تشاركها.

## أول رفع

1. أنشئ حسابًا في [github.com](https://github.com)، ثم مستودعًا جديدًا من زر New. اتركه فارغًا.
2. سيعطيك رابطًا مثل `https://github.com/laila/shop.git`.
3. من مجلد مشروعك:

```bash
git remote add origin https://github.com/laila/shop.git
git push -u origin main
```

- `remote` نسخة بعيدة من المستودع. و`origin` الاسم المعتاد لها.
- `push` ارفع. و`-u` تعني: تذكّر هذا المكان. بعدها تكفي `git push`.

## الكلمات الأربع

| الأمر | الاتجاه |
|---|---|
| `git clone رابط` | خذ نسخة كاملة من مشروع، أول مرة فقط |
| `git push` | من جهازك إلى GitHub |
| `git pull` | من GitHub إلى جهازك |
| `git fetch` | انظر ما الجديد هناك، دون أن تغيّر ملفاتك |

:::warning عام يعني عام
المستودع الذي تختار له Public يراه كل الناس، ومعه تاريخه كله. قبل أول رفع، راجع درس [ما لا يُحفظ أبدًا](#/t/git/ignore).
:::

:::exercise shell أول رفع لك
مستودع `shop` جاهز ومحفوظ. و«GitHub» هنا وهمي، فلا تحتاج حسابًا.

1. اربطه بالرابط `https://github.com/you/shop.git` باسم `origin`.
2. ارفع الفرع `main`.
3. أضف ملفًا اسمه `README.md` بأي محتوى، واحفظه، ثم ارفعه أيضًا.
```bash setup
mkdir shop
cd shop
git init
echo "<h1>المتجر</h1>" > index.html
git add .
git commit -m "الصفحة الرئيسية"
cd ..
```
```bash solution
cd shop
git remote add origin https://github.com/you/shop.git
git push -u origin main
echo "# متجري" > README.md
git add .
git commit -m "عرّف بالمشروع"
git push
```
```js check
test('ربطت المستودع باسم `origin`', () => equal(repo('shop').remotes.origin, 'https://github.com/you/shop.git'))
test('حفظت `README.md`', () => repo('shop').tracked.includes('README.md'))
test('كل ما حفظته موجود على GitHub', () => repo('shop').pushed('main'))
test('رفعت مرتين', () => history.filter((line) => line.includes('git push')).length >= 2)
```
```hint
الأمر الأول: `git remote add origin https://github.com/you/shop.git`.
```
```hint
الحفظ لا يرفع. بعد `git commit` تحتاج `git push`.
```
:::

:::note ملف README
يظهر في الصفحة الأولى لمستودعك. اكتب فيه: ما المشروع، وكيف يُشغَّل، وصورة له. هذا أول ما يقرأه من يفكر في توظيفك.
:::

:::quiz
حفظت بـ `git commit`، ثم فتحت GitHub فلم تجد التغيير. لماذا؟
- [ ] GitHub يحتاج يومًا ليتحدث
- [x] الحفظ على جهازك فقط، ولم أكتب git push
- [ ] الرسالة مكررة
> `commit` محلي، و`push` هو الذي يرفع. لذلك تستطيع أن تعمل وتحفظ بلا إنترنت، ثم ترفع كل شيء مرة واحدة.
:::
