---
title: جرّب بلا خوف على فرع
summary: الفرع نسخة موازية تجرّب فيها فكرة، ثم تدمجها إن نجحت أو تحذفها إن فشلت.
minutes: 12
---
تريد أن تغيّر تصميم الموقع كله، وقد لا يعجبك. أنشئ **فرعًا (branch)**: خطًا موازيًا للعمل. الفرع الأساسي `main` يبقى سليمًا طوال الوقت.

| الأمر | ماذا يفعل |
|---|---|
| `git switch -c new-design` | أنشئ فرعًا وانتقل إليه |
| `git switch main` | ارجع إلى الأساسي |
| `git branch` | اعرض الفروع. والنجمة بجانب الحالي |
| `git merge new-design` | ادمج الفرع في الذي تقف عليه |
| `git branch -d new-design` | احذف فرعًا انتهيت منه |

جرّب بنفسك، وراقب ملفاتك وهي تتغير مع كل انتقال: `cd site`، ثم `ls`، ثم `git switch dark-mode`، ثم `ls`:

```shell live
mkdir site
cd site
git init
echo "<h1>متجري</h1>" > index.html
git add .
git commit -m "أول صفحة"
git switch -c dark-mode
echo "body { background: black }" > dark.css
git add .
git commit -m "أضف الوضع الليلي"
git switch main
cd ..
```

الملف `dark.css` يظهر ويختفي. لم يُحذف، بل هو محفوظ في فرعه.

:::note ادمج وأنت في المكان الصحيح
الدمج يجلب التغييرات **إلى الفرع الذي تقف عليه**. لتضيف الوضع الليلي إلى الموقع: قف على `main` أولًا، ثم `git merge dark-mode`.
:::

:::order
رتّب خطوات تجربة فكرة جديدة:
```bash
git switch -c idea
git add .
git commit -m "جرّب الفكرة"
git switch main
git merge idea
git branch -d idea
```
> أنشئ الفرع، واعمل فيه واحفظ، ثم ارجع إلى الأساسي وادمج، ثم احذف الفرع الذي انتهى دوره.
:::

:::exercise shell صفحة جديدة على فرع
في مستودع `shop`:

1. أنشئ فرعًا اسمه `about` وانتقل إليه.
2. أنشئ فيه الملف `about.html` بأي محتوى، واحفظه.
3. ارجع إلى `main` وادمج الفرع.
4. احذف الفرع `about`.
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
git switch -c about
echo "<h1>من نحن</h1>" > about.html
git add .
git commit -m "أضف صفحة من نحن"
git switch main
git merge about
git branch -d about
```
```js check
test('عملت على فرع اسمه `about`', () => history.some((line) => /git (switch -c|checkout -b|branch) about/.test(line)))
test('أنت الآن على `main`', () => equal(repo('shop').branch, 'main'))
test('الصفحة وصلت إلى `main`', () => repo('shop').tracked.includes('about.html'))
test('حذفت الفرع بعد الدمج', () => equal(repo('shop').branches, ['main']))
test('كل شيء محفوظ', () => repo('shop').clean)
```
```hint
بعد `git switch -c about` انظر إلى الاسم بين القوسين. يجب أن يصير `(about)`.
```
```hint
قبل الدمج: `git switch main`. الدمج يجلب إلى المكان الذي تقف فيه.
```
:::

:::quiz
أنت على `main` وكتبت `git merge login`. أي فرع يتغيّر؟
- [x] `main`
- [ ] `login`
- [ ] الاثنان
> الفرع الذي تقف عليه هو الذي يستقبل. و`login` يبقى كما هو.
:::
