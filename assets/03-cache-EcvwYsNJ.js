var e=`---
title: التخزين المؤقت
summary: أسرع طلب هو الذي لا يُرسل.
minutes: 12
---
الخادم يخبر المتصفح كم يحتفظ بالملف:

| الملف | \`Cache-Control\` | لماذا |
|---|---|---|
| \`index-a1b2c3.js\` | \`public, max-age=31536000, immutable\` | الاسم يتغير مع المحتوى، فهو آمن للأبد |
| \`index.html\` | \`no-cache\` | خزّنه، لكن اسأل الخادم قبل استخدامه |
| بيانات حساب | \`private, no-store\` | لا يخزنها أحد |

Vite يضيف الـ hash إلى أسماء الملفات. عند النشر يشير \`index.html\` الجديد إلى أسماء جديدة، فلا يبقى أحد على نسخة قديمة.

\`no-cache\` لا تعني "لا تخزّن"، تلك \`no-store\`. الأولى تعني "تأكد أولًا"، فإذا لم يتغير الملف يرد الخادم \`304\` بلا محتوى.

## طبقات التخزين

المتصفح، ثم CDN، ثم ذاكرة الخادم (مثل Redis)، ثم قاعدة البيانات. كلما أجاب الأقرب كان أسرع.

الصعب هو **الإبطال**: متى تصبح النسخة قديمة؟ إما بمدة، أو بحذفها عند التعديل.

:::quiz
نشرت نسخة جديدة، وبعض الزوار ما زالوا يرون القديمة. ما السبب الأرجح؟
- [x] \`index.html\` مخزّن بمدة طويلة
- [ ] ملفات JS فيها hash
- [ ] الموقع يستخدم CDN
> إذا بقي \`index.html\` القديم، فسيطلب أسماء الملفات القديمة.
:::

:::exercise js ذاكرة لها مدة
اكتب \`cached(load, ttl)\` تعيد دالة \`(key)\`:

- أول مرة تستدعي \`load(key)\` وتحفظ الناتج.
- خلال \`ttl\` جزء من الألف من الثانية تعيد المحفوظ بلا استدعاء.
- بعدها تستدعي \`load\` من جديد.
- لكل \`key\` نتيجته.
\`\`\`js starter
function cached(load, ttl) {

}
\`\`\`
\`\`\`js solution
function cached(load, ttl) {
  const store = new Map();
  return (key) => {
    const hit = store.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.value;
    const value = load(key);
    store.set(key, { value, at: Date.now() });
    return value;
  };
}
\`\`\`
\`\`\`js check
const make = (ttl) => { let calls = 0; const f = cached((k) => k + ':' + ++calls, ttl); return { f, calls: () => calls } }
test('الاستدعاء الثاني من الذاكرة', () => { const m = make(1000); return equal([m.f('a'), m.f('a'), m.calls()], ['a:1', 'a:1', 1]) })
test('لكل مفتاح نتيجته', () => { const m = make(1000); return equal([m.f('a'), m.f('b'), m.f('a')], ['a:1', 'b:2', 'a:1']) })
test('تنتهي المدة', async () => { const m = make(30); m.f('a'); await wait(60); return equal([m.f('a'), m.calls()], ['a:2', 2]) })
test('تحفظ القيم الفارغة أيضًا', () => { let n = 0; const f = cached(() => { n++; return undefined }, 1000); f('x'); f('x'); return equal(n, 1) })
\`\`\`
:::
`;export{e as default};