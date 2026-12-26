---
title: اعمل مع فريق
summary: خذ عمل زملائك قبل أن ترفع، واطلب مراجعة قبل الدمج بـ Pull Request.
minutes: 13
---
## اسحب قبل أن ترفع

زميلتك رفعت تعديلًا وأنت تعمل. عندما تكتب `git push` سيرفض GitHub:

```text
 ! [rejected]        main -> main (fetch first)
```

هذا حماية لا خطأ: لو قُبل رفعك، لاختفى عملها. الحل:

```bash
git pull
git push
```

`git pull` يجلب عملها ويدمجه مع عملك، ثم ترفع الاثنين.

:::note على جهازك
في أول مرة قد يسألك Git كيف يدمج. اختر الطريقة المعتادة مرة واحدة: `git config --global pull.rebase false`.
:::

:::exercise shell زميلتك سبقتك
في مستودع `shop` حفظت صفحة الأسعار ولم ترفعها بعد. وفي هذه الأثناء رفعت زميلتك صفحة التواصل.

ارفع عملك دون أن يضيع عملها. ابدأ بـ `git push` لترى الرفض بنفسك.
```bash setup
mkdir shop
cd shop
git init
echo "<h1>المتجر</h1>" > index.html
git add .
git commit -m "الصفحة الرئيسية"
git remote add origin https://github.com/you/shop.git
git push -u origin main
cd ..
git clone https://github.com/you/shop.git mate
cd mate
echo "<h1>تواصل</h1>" > contact.html
git add .
git commit -m "صفحة التواصل من زميلتك"
git push
cd ..
rm -rf mate
cd shop
echo "<h1>الأسعار</h1>" > prices.html
git add .
git commit -m "صفحة الأسعار"
cd ..
```
```bash solution
cd shop
git push
git pull --no-rebase
git push
```
```js check
test('وصلتك صفحة زميلتك', () => has('shop/contact.html'))
test('صفحتك ما زالت موجودة', () => has('shop/prices.html'))
test('عملك وعملها معًا على GitHub', () => repo('shop').pushed('main') && repo('shop').log.includes('صفحة التواصل من زميلتك'))
test('لم تستخدم الرفع بالقوة', () => !history.some((line) => /push.*(-f\b|--force)/.test(line)))
```
```hint
رُفض الرفع لأن على GitHub ما ليس عندك. اجلبه أولًا بـ `git pull`.
```
:::

:::warning لا ترفع بالقوة
`git push --force` يمحو ما على GitHub ويضع نسختك مكانه. ستجد من ينصحك به ليختفي الرفض، وقد يختفي معه عمل يوم كامل لغيرك.
:::

## Pull Request

في الفرق لا يرفع أحد إلى `main` مباشرة. الطريقة المعتادة:

:::order
رتّب خطوات العمل في فريق:
```text
اسحب آخر نسخة من main
أنشئ فرعًا جديدًا لمهمتك
اعمل واحفظ على الفرع
ارفع الفرع إلى GitHub
افتح Pull Request واشرح ما غيّرته
عدّل حسب ملاحظات المراجعة
ادمج الفرع في main
```
> الـ Pull Request صفحة على GitHub تقول: هذا عملي، راجعوه قبل أن يدخل المشروع. فيها الفرق سطرًا سطرًا، ومكان للنقاش.
:::

هكذا تشارك أيضًا في المشاريع المفتوحة التي لا تملكها: تأخذ نسخة منها إلى حسابك بزر **Fork**، وتعمل على فرع، ثم تفتح Pull Request لأصحابها. وهذا الموقع نفسه [مشروع مفتوح](https://github.com/Raad-Salem/learning-center)، وتستطيع أن تبدأ بتصحيح خطأ إملائي فيه.

:::exercise shell جهّز فرعًا للمراجعة
زميلك يطلب تغيير العنوان. اعمل كما يعمل الفريق:

1. من مستودع `shop`، أنشئ فرعًا اسمه `new-title`.
2. اجعل محتوى `title.txt` هو `متجر الحارة`، واحفظه.
3. ارفع **الفرع الجديد** إلى `origin`، ولا تلمس `main`.
```bash setup
mkdir shop
cd shop
git init
echo "متجري" > title.txt
git add .
git commit -m "الاسم الأول"
git remote add origin https://github.com/you/shop.git
git push -u origin main
cd ..
```
```bash solution
cd shop
git switch -c new-title
echo "متجر الحارة" > title.txt
git commit -am "غيّر اسم المتجر"
git push -u origin new-title
```
```js check
test('العمل على الفرع `new-title`', () => repo('shop').branches.includes('new-title'))
test('العنوان الجديد محفوظ', () => equal((repo('shop').committed('title.txt') ?? '').trim(), 'متجر الحارة'))
test('الفرع مرفوع إلى GitHub', () => repo('shop').pushed('new-title'))
test('الفرع `main` كما كان', () => equal(repo('shop').logOf('main').length, 1))
```
```hint
الرفع الأول لأي فرع جديد يحتاج اسمه: `git push -u origin new-title`.
```
:::

:::quiz
رُفض الرفع برسالة `fetch first`. ماذا تفعل؟
- [ ] `git push --force`
- [x] `git pull` ثم `git push`
- [ ] أحذف المستودع وأبدأ من جديد
> اجلب عمل غيرك أولًا، وحل التعارض إن وُجد، ثم ارفع.
:::

هذه أوامر Git التي يستخدمها معظم المبرمجين كل يوم. الباقي تبحث عنه عند الحاجة.
