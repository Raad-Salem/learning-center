---
title: شاهد الفرق وتراجع
summary: ماذا تغيّر منذ آخر حفظ، وكيف تتراجع عن تعديل أو عن حفظ كامل بأمان.
minutes: 12
---
## ماذا تغيّر؟

`git diff` يعرض الأسطر التي تغيّرت منذ آخر حفظ. السطر الذي يبدأ بـ `-` حُذف، والذي يبدأ بـ `+` أُضيف:

```text
-<h1>متجري</h1>
+<h1>متجر الحارة</h1>
```

و`git diff --staged` يعرض ما وضعته في الصندوق بـ `git add` ولم تحفظه بعد.

جرّب: `cd site`، ثم `git diff`:

```shell live
mkdir site
cd site
git init
echo "<h1>متجري</h1>" > index.html
git add .
git commit -m "أول صفحة"
echo "<h1>متجر الحارة</h1>" > index.html
cd ..
```

## ثلاث حالات للتراجع

| ماذا حدث | الأمر | النتيجة |
|---|---|---|
| عدّلت ملفًا وتريد نسخته المحفوظة | `git restore index.html` | يضيع التعديل، ويرجع الملف كما كان |
| أضفت ملفًا إلى الصندوق بالخطأ | `git restore --staged index.html` | يخرج من الصندوق، والتعديل باقٍ |
| حفظت شيئًا وتريد إلغاء أثره | `git revert HEAD` | حفظ جديد يعكس الحفظ الأخير |

`HEAD` تعني «الحفظ الذي أقف عليه الآن». و`HEAD~1` الذي قبله.

:::warning git restore يمحو تعديلك
التعديل الذي لم تحفظه لا نسخة منه في أي مكان. شاهده بـ `git diff` قبل أن تتراجع عنه.
:::

:::note لماذا revert وليس الحذف؟
`git revert` يضيف حفظًا جديدًا يلغي القديم، فيبقى التاريخ صادقًا، ولا يتعطل عمل من أخذوا نسختك. أما `git reset --hard` فيمحو من التاريخ، ويمحو معه تعديلاتك غير المحفوظة. ابتعد عنه حتى تعتاد على Git.
:::

:::quiz
عدّلت ملفًا، ثم اكتشفت أن كل التعديل خطأ. لم تكتب `git add` بعد. ماذا تكتب؟
- [x] `git restore index.html`
- [ ] `git revert HEAD`
- [ ] `git restore --staged index.html`
> لم تحفظ شيئًا، فلا يوجد حفظ لتعكسه. و`--staged` يخرج الملف من الصندوق فقط، والملف ليس فيه أصلًا.
:::

:::exercise shell أنقذ الموقع
في مستودع `cafe` مشكلتان:

1. الملف `menu.html` فيه تعديل خاطئ **لم يُحفظ**. أرجعه إلى آخر نسخة محفوظة.
2. آخر حفظ رسالته `احذف الأسعار`، وكان خطأ. ألغِ أثره بحفظ جديد، ولا تمحه من التاريخ.

ابدأ بـ `git status` و`git log --oneline` لتفهم الوضع.
```bash setup
mkdir cafe
cd cafe
git init
echo "<h1>القائمة</h1>" > menu.html
echo "قهوة 2" > prices.txt
git add .
git commit -m "أضف القائمة والأسعار"
rm prices.txt
git add .
git commit -m "احذف الأسعار"
echo "كلام بلا معنى" > menu.html
cd ..
```
```bash solution
cd cafe
git restore menu.html
git revert HEAD --no-edit
```
```js check
test('رجع `menu.html` كما كان', () => equal((read('cafe/menu.html') ?? '').trim(), '<h1>القائمة</h1>'))
test('رجع ملف الأسعار `prices.txt`', () => equal((read('cafe/prices.txt') ?? '').trim(), 'قهوة 2'))
test('الحفظ الخاطئ ما زال في التاريخ', () => repo('cafe').log.includes('احذف الأسعار'))
test('ألغيته بحفظ جديد', () => repo('cafe').log.length >= 3)
test('كل شيء محفوظ', () => repo('cafe').clean)
```
```hint
ابدأ بالتعديل غير المحفوظ: `git restore menu.html`. لن يقبل Git أن يعكس حفظًا وعندك تعديل معلّق.
```
```hint
الحفظ الخاطئ هو الأخير، أي `HEAD`: ‏`git revert HEAD`. على جهازك سيفتح محررًا للرسالة، و`--no-edit` يتجاوزه.
```
:::
