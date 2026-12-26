---
title: ما لا يُحفظ أبدًا
summary: ملف .gitignore، ولماذا لا تدخل كلمات السر ومجلد node_modules إلى Git.
minutes: 9
---
ليس كل ما في المجلد يستحق الحفظ. ثلاثة أنواع لا تدخل Git:

- **الأسرار**: كلمات السر ومفاتيح الخدمات، وتوضع عادة في ملف `.env`.
- **ما يمكن إعادة إنشائه**: مثل `node_modules` و`dist`. حجمها كبير، ويعيدها أمر واحد.
- **ملفات جهازك**: مثل `.DS_Store` و`Thumbs.db`.

تكتب أسماءها في ملف اسمه `.gitignore` في أول المشروع، وGit سيتصرف كأنها غير موجودة:

```text
# أسرار
.env

# يُعاد إنشاؤها
node_modules/
dist/

# كل الملفات التي تنتهي بـ log
*.log
```

:::fill
أكمل `.gitignore` ليتجاهل المجلد `build` وكل ملف ينتهي بـ `.tmp`:
```text
[[build/|build|/build|/build/]]
[[*.tmp]]
```
> `/` في الآخر تعني مجلدًا. و`*` تعني أي اسم.
:::

:::warning الحذف لا يكفي
إن حفظت كلمة سر ثم حذفتها في الحفظ التالي، فهي ما زالت في التاريخ، ويراها كل من يفتح المستودع. إذا رفعت مفتاحًا بالخطأ، **غيّر المفتاح نفسه** من موقع الخدمة فورًا.
:::

## إن كان الملف محفوظًا من قبل

`.gitignore` يمنع الملفات الجديدة فقط. الملف الذي يتابعه Git سيبقى متابَعًا حتى تخرجه بنفسك:

```bash
git rm --cached .env
```

الخيار `--cached` يخرجه من Git ويتركه على جهازك.

:::exercise shell احمِ السر
في مشروع `app` ملفان جديدان: `app.js` الذي تريد حفظه، و`.env` الذي فيه كلمة سر.

1. أنشئ `.gitignore` يتجاهل `.env`.
2. احفظ كل شيء آخر برسالة `أول حفظ`.
```bash setup
mkdir app
cd app
git init
echo "console.log('مرحبا')" > app.js
echo "PASSWORD=12345" > .env
cd ..
```
```bash solution
cd app
echo ".env" > .gitignore
git add .
git commit -m "أول حفظ"
```
```js check
test('ملف `.gitignore` يذكر `.env`', () => (read('app/.gitignore') ?? '').split('\n').some((line) => line.trim() === '.env'))
test('حفظت `app.js`', () => repo('app').tracked.includes('app.js'))
test('حفظت `.gitignore` نفسه، ليستفيد منه غيرك', () => repo('app').tracked.includes('.gitignore'))
test('كلمة السر ليست في Git', () => !repo('app').tracked.includes('.env'))
test('الملف `.env` ما زال على جهازك', () => has('app/.env'))
```
```hint
لكتابة سطر في ملف جديد: `echo ".env" > .gitignore`.
```
```hint
حفظت `.env` بالخطأ؟ اضغط «ابدأ من جديد»، لأن التاريخ يتذكره.
```
:::

:::quiz
لماذا لا نحفظ `node_modules`؟
- [ ] لأنه سري
- [x] لأن الأمر npm install يعيده كما هو، وحجمه كبير
- [ ] لأن Git لا يقبل المجلدات
> الملفان `package.json` و`package-lock.json` يكفيان ليعرف npm ماذا ينزّل.
:::
