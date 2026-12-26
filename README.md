<div dir="rtl">

# مركز التعلّم

دروس تفاعلية بالعربية في البرمجة والشبكات. تقرأ شرحًا قصيرًا، ثم تكتب الكود وتشغّله داخل المتصفح، ويفحص الموقع حلك. كل درس محطة على خريطة مترو، وتضيء عندما تنهيه. بلا حساب، وتقدّمك محفوظ في متصفحك.

**[افتح الموقع وابدأ التعلّم](https://raad-salem.github.io/learning-center/)**

[![خريطة المسارات في الموقع](public/share.png)](https://raad-salem.github.io/learning-center/)

## المسارات

127 درسًا في 14 مسارًا:

| المسار | الدروس | ماذا تتعلم |
|---|---|---|
| HTML | 17 | بنية الصفحة من أول وسم حتى النماذج والوصولية، مع فهرس فيه 113 عنصرًا |
| CSS | 9 | التنسيق والتخطيط والتجاوب مع كل الشاشات |
| JavaScript | 22 | البرمجة من الصفر حتى التعامل مع الـ APIs |
| TypeScript | 7 | أنواع تكشف الأخطاء قبل تشغيل الكود |
| React | 10 | واجهات تفاعلية من مكوّنات صغيرة |
| React Native | 7 | تطبيقات موبايل بنفس أفكار React |
| SQL وSupabase | 7 | تخزين البيانات والاستعلام عنها وحمايتها |
| XML | 4 | تبادل البيانات بين الأنظمة وملفات الإعداد |
| SEO | 5 | كيف تظهر صفحتك في نتائج البحث |
| تحسين الأداء | 4 | صفحات أسرع وأخف |
| Load Balancing | 4 | توزيع الضغط على أكثر من خادم، مع محاكي |
| Python | 9 | الأتمتة والبيانات والباك إند |
| Java | 9 | البرمجة الكائنية والأنظمة الكبيرة |
| CCNA | 13 | الشبكات حتى إعداد أجهزة Cisco، مع محاكي أوامر ومدرّب subnetting |

**من أين أبدأ؟** لبناء مواقع وتطبيقات: HTML، ثم CSS، ثم JavaScript، ثم TypeScript، ثم React، ثم React Native. مسارات Python وJava وCCNA مستقلة.

## التشغيل على جهازك

تحتاج [Node.js](https://nodejs.org) بإصدار 22.22 أو أحدث:

```bash
git clone https://github.com/Raad-Salem/learning-center.git
cd learning-center
npm install
npm run dev
```

ثم افتح الرابط الذي يظهر في الطرفية.

للنشر: `npm run build` ينتج مجلد `dist` يعمل على أي استضافة ملفات ثابتة، ومن أي مجلد فرعي. ولتحديث نسختك على GitHub Pages: `npm run deploy`، وهو يبني الموقع ويرفعه إلى فرع `gh-pages`.

## حدود تعرفها

- **Java** بلا مشغّل داخل المتصفح. أسئلتها توقّع وإكمال وترتيب، ولتشغيل الأمثلة تحتاج JDK على جهازك.
- **Python** تُحمَّل من الإنترنت عند أول تشغيل.
- **محاكي Cisco** يغطي أوامر الدروس فقط. للتدريب الأوسع استخدم Cisco Packet Tracer.
- **React Native** تُعرض عبر react-native-web، فما يخص الجهاز نفسه، مثل الكاميرا، يحتاج هاتفًا أو محاكيًا.

## أضف درسًا

كل درس ملف Markdown في `content/<المسار>/`، والرقم في أول اسمه يحدد ترتيبه. مثال: `content/js/23-my-lesson.md`

`````markdown
---
title: عنوان الدرس
summary: جملة واحدة تصف ما سيتعلمه القارئ.
minutes: 10
---
الشرح هنا. وهذا مثال يشغّله القارئ ويعدّله:

```js live
console.log(1 + 1);
```

:::quiz
ما نوع `42`؟
- [ ] `string`
- [x] `number`
> الشرح الذي يظهر بعد الإجابة الصحيحة.
:::

:::exercise js اجمع رقمين
اكتب الدالة `add`.
```js starter
function add(a, b) {}
```
```js solution
function add(a, b) { return a + b; }
```
```js check
test('تجمع رقمين', () => equal(add(2, 3), 5))
```
```hint
استخدم `return`.
```
:::
`````

| الكتلة | الاستخدام |
|---|---|
| `:::note` و`:::warning` و`:::project` | ملاحظة، أو خطأ شائع، أو ربط بالمشاريع الحقيقية |
| `:::quiz` | سؤال بإجابة صحيحة واحدة |
| `:::predict` | كود، ثم المخرجات المتوقعة في كتلة `text answer` |
| `:::fill` | كود فيه فراغات بين `[[` و`]]` |
| `:::order` | أسطر مكتوبة بالترتيب الصحيح، والموقع يخلطها |
| `:::exercise` | تمرين بكود وفحص. المحركات: `html` و`js` و`ts` و`react` و`native` و`python` و`sql` و`xml` و`ios` |

قبل أن ترسل Pull Request، تأكد أن حلك ينجح وأن كود البداية لا ينجح:

```bash
npm run verify:content -- js   # مسار واحد أو أكثر: js,html
npm run verify:java            # دروس Java، ويحتاج JDK 21
npm test
npm run typecheck
```

`verify:content` يحتاج Google Chrome على الجهاز، لأنه يشغّل الدروس في متصفح حقيقي.

## كيف بُني؟

React وTypeScript وVite. كود المتعلم يعمل معزولًا داخل Web Worker أو iframe، ولا يصل إلى أي خادم. قاعدة البيانات هي PostgreSQL حقيقية عبر [PGlite](https://pglite.dev)، وPython عبر [Pyodide](https://pyodide.org).

</div>
