---
title: Terminal وGit
summary: مهام يومية حقيقية على جهاز وهمي.
minutes: 40
---
## أول خطوة

:::exercise shell رتّب الصور
في مجلدك صور وملف نصي مختلطة. أنشئ مجلدًا اسمه `photos`، وانقل إليه كل الصور التي تنتهي بـ `.jpg`، واترك الباقي مكانه.
```bash setup
touch sea.jpg cat.jpg home.jpg
echo "مواعيد" > todo.txt
```
```bash solution
mkdir photos
mv *.jpg photos
```
```js check
test('الصور الثلاث داخل `photos`', () => equal(names('photos'), ['cat.jpg', 'home.jpg', 'sea.jpg']))
test('لم تبقَ صورة خارجه', () => !names('.').some((name) => name.endsWith('.jpg')))
test('الملف `todo.txt` مكانه', () => has('todo.txt'))
```
```hint
`*.jpg` تعني كل ملف ينتهي بـ `.jpg`. جرّب `ls *.jpg` أولًا.
```
:::

:::exercise shell ابحث في السجل
في الملف `server.log` مئات الأسطر عادة، وهنا ستة. احفظ الأسطر التي فيها كلمة `ERROR` فقط في ملف جديد اسمه `errors.txt`.
```bash setup
echo "09:00 OK start" > server.log
echo "09:05 ERROR database is down" >> server.log
echo "09:06 OK retry" >> server.log
echo "09:07 ERROR timeout" >> server.log
echo "09:10 OK connected" >> server.log
echo "09:30 OK stop" >> server.log
```
```bash solution
grep ERROR server.log > errors.txt
```
```js check
test('في `errors.txt` سطرا الخطأ فقط', () => equal(read('errors.txt'), '09:05 ERROR database is down\n09:07 ERROR timeout\n'))
test('السجل الأصلي كما هو', () => (read('server.log') ?? '').split('\n').length === 7)
```
```hint
`grep كلمة ملف` يعرض الأسطر التي فيها الكلمة. والعلامة `>` توجّه النتيجة إلى ملف.
```
:::

## تمرّن

:::exercise shell مشروع من الصفر إلى GitHub
من البداية إلى النهاية:

1. أنشئ مجلدًا اسمه `portfolio`، واجعله مستودع Git.
2. أنشئ فيه `index.html` و`README.md` بأي محتوى.
3. احفظ الملفين.
4. اربطه بالرابط `https://github.com/you/portfolio.git`، وارفع `main`.
```bash solution
mkdir portfolio
cd portfolio
git init
echo "<h1>أعمالي</h1>" > index.html
echo "# أعمالي" > README.md
git add .
git commit -m "أول نسخة من موقعي"
git remote add origin https://github.com/you/portfolio.git
git push -u origin main
```
```js check
test('المجلد `portfolio` مستودع', () => isDir('portfolio/.git'))
test('الملفان محفوظان', () => ['README.md', 'index.html'].every((name) => repo('portfolio').tracked.includes(name)))
test('لا شيء ينتظر الحفظ', () => repo('portfolio').clean)
test('مربوط بالرابط الصحيح', () => equal(repo('portfolio').remotes.origin, 'https://github.com/you/portfolio.git'))
test('العمل مرفوع', () => repo('portfolio').pushed('main'))
```
:::

:::exercise shell حفظت على الفرع الخطأ
كتبت ميزة `search.html` ونسيت أن تنشئ فرعًا، وهي ما زالت **غير محفوظة** على `main`. انقلها إلى فرع اسمه `search` واحفظها هناك، دون أن يتغير `main`.
```bash setup
mkdir shop
cd shop
git init
echo "<h1>المتجر</h1>" > index.html
git add .
git commit -m "الصفحة الرئيسية"
echo "<input type=search>" > search.html
cd ..
```
```bash solution
cd shop
git switch -c search
git add .
git commit -m "أضف البحث"
```
```js check
test('الميزة محفوظة على الفرع `search`', () => repo('shop').logOf('search').length === 2)
test('أنت على `search` وفيه الملف', () => repo('shop').branch === 'search' && repo('shop').tracked.includes('search.html'))
test('الفرع `main` فيه حفظ واحد كما كان', () => equal(repo('shop').logOf('main').length, 1))
```
```hint
التعديلات غير المحفوظة تنتقل معك عندما تنشئ فرعًا جديدًا.
```
:::

## أصعب قليلًا

:::exercise shell مهمة عاجلة في منتصف العمل
أنت على فرع `redesign` وعندك تعديل **غير مكتمل** في `index.html`. اتصل المدير: في `main` خطأ في `phone.txt`، ويجب أن يصير الرقم `555-0199` الآن.

1. ضع تعديلك جانبًا دون أن تحفظه كـ commit.
2. أصلح `phone.txt` على `main` واحفظه.
3. ارجع إلى `redesign` واسترجع تعديلك.
```bash setup
mkdir site
cd site
git init
echo "<h1>قديم</h1>" > index.html
echo "555-0100" > phone.txt
git add .
git commit -m "الموقع"
git switch -c redesign
echo "<h1>نصف التصميم الجديد</h1>" > index.html
cd ..
```
```bash solution
cd site
git stash
git switch main
echo "555-0199" > phone.txt
git commit -am "صحح رقم الهاتف"
git switch redesign
git stash pop
```
```js check
test('الرقم مصحح ومحفوظ على `main`', () => repo('site').logOf('main').length === 2)
test('رجعت إلى `redesign`', () => equal(repo('site').branch, 'redesign'))
test('تعديلك رجع كما كان', () => (read('site/index.html') ?? '').includes('نصف التصميم الجديد'))
test('وما زال غير محفوظ، لأنه لم يكتمل', () => equal(repo('site').changed, ['index.html']))
test('الرقم الجديد هو 555-0199', () => history.some((line) => line.includes('555-0199')))
```
```hint
`git stash` يضع التعديلات جانبًا وينظف المجلد، و`git stash pop` يعيدها.
```
:::
