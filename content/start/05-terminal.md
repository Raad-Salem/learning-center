---
title: الـ Terminal بلا خوف
summary: شاشة سوداء تكتب فيها أوامر بدل الضغط بالفأرة. سبعة أوامر تكفيك لوقت طويل.
minutes: 12
---
**الـ Terminal** نافذة تكتب فيها للجهاز ماذا يفعل. ما تعمله فيها هو نفسه ما تعمله بالفأرة: تفتح مجلدًا، وتنسخ ملفًا، وتشغّل برنامجًا. الفرق أنك تكتبه.

ستحتاجها لأن أدوات البرمجة، مثل Git وNode، تُشغَّل منها. ولأن أي شرح على الإنترنت يعطيك أمرًا تنسخه.

## شكل الأمر

```bash
cp -r images backup
```

- `cp` اسم الأمر: انسخ.
- `-r` خيار يغيّر طريقة عمله: مع كل ما في المجلد. الخيارات تبدأ بـ `-`.
- `images backup` على ماذا يعمل: من `images` إلى `backup`.

## الأوامر السبعة

| الأمر | ماذا يفعل |
|---|---|
| `pwd` | أين أنا الآن؟ |
| `ls` | ماذا يوجد هنا؟ |
| `cd blog` | ادخل إلى المجلد `blog`. و`cd ..` للرجوع |
| `mkdir blog` | أنشئ مجلدًا اسمه `blog` |
| `touch a.txt` | أنشئ ملفًا فارغًا |
| `cp a.txt b.txt` | انسخ `a.txt` في ملف جديد اسمه `b.txt` |
| `mv a.txt blog` | انقل الملف إلى `blog`. وإن لم يكن مجلدًا بهذا الاسم، صار الاسم الجديد للملف |

جرّبها هنا. الجهاز وهمي، فلا تخف:

```shell live
mkdir photos
touch hello.txt
```

:::note حيلتان توفران الوقت
السهم للأعلى يعيد الأمر السابق. ومفتاح Tab يكمل اسم الملف بعد أن تكتب أول حروفه. جرّب `cat he` ثم Tab.
:::

:::warning الحذف نهائي
الأمر `rm a.txt` يحذف الملف، و`rm -r blog` يحذف المجلد وكل ما فيه. لا توجد سلة محذوفات. قبل أن تحذف على جهازك الحقيقي، اكتب `pwd` ثم `ls` وتأكد أين أنت. ولا تنفّذ أمرًا فيه `rm -rf` نسخته من الإنترنت وأنت لا تفهمه.
:::

:::quiz
نسخت من شرح على الإنترنت أمرًا لا تعرفه. ماذا تفعل؟
- [ ] أنفّذه، فالشرح عليه تعليقات كثيرة
- [x] أبحث عن معنى كل جزء فيه أولًا
- [ ] أنفّذه في مجلد آخر، فلا ضرر
> الأمر يعمل بصلاحياتك أنت، وقد يصل إلى أي مجلد عندك. دقيقة من القراءة أرخص من استرجاع ملفاتك.
:::

:::exercise shell جهّز مجلد مشروع
أنشئ هذا الترتيب:

```text
blog/
  index.html
  css/
    style.css
```

ثم غيّر اسم الملف القديم `old-notes.txt` الموجود عندك إلى `notes.txt`، وانقله إلى داخل `blog`.
```bash setup
echo "أفكار للمدونة" > old-notes.txt
```
```bash solution
mkdir blog
mkdir blog/css
touch blog/index.html
touch blog/css/style.css
mv old-notes.txt blog/notes.txt
```
```js check
test('المجلد `blog` موجود', () => isDir('blog'))
test('فيه `index.html`', () => has('blog/index.html') && !isDir('blog/index.html'))
test('المجلد `blog/css` موجود', () => isDir('blog/css'))
test('فيه `style.css`', () => has('blog/css/style.css'))
test('الملف صار `blog/notes.txt` ومحتواه كما كان', () => (read('blog/notes.txt') ?? '').includes('أفكار'))
test('لم يبقَ ملف بالاسم القديم', () => !has('old-notes.txt') && !has('blog/old-notes.txt'))
```
```hint
تستطيع أن تنشئ المجلد دون أن تدخل إليه: `mkdir blog` ثم `mkdir blog/css`.
```
```hint
النقل وتغيير الاسم في أمر واحد: `mv old-notes.txt blog/notes.txt`.
```
:::

:::note على جهازك
في Windows ثبّت Git من git-scm.com واستخدم Git Bash، فالأوامر فيه هي نفسها هنا. وفي Mac وLinux افتح التطبيق المسمى Terminal.
:::
