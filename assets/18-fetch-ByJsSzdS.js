var e=`---
title: جلب البيانات من API
summary: HTTP وJSON وfetch، مع التعامل مع البطء والفشل.
minutes: 18
---
التطبيق يطلب من الخادم، والخادم يرد. الطلب فيه **طريقة** وعنوان، والرد فيه **رقم حالة** ومحتوى.

| الطريقة | تعني |
|---|---|
| \`GET\` | أعطني |
| \`POST\` | أنشئ |
| \`PATCH\` أو \`PUT\` | عدّل |
| \`DELETE\` | احذف |

| الحالة | تعني |
|---|---|
| 200 و201 | نجح، أو أُنشئ |
| 400 | طلبك فيه خطأ |
| 401 و403 | لم تسجل الدخول، أو لا تملك صلاحية |
| 404 | غير موجود |
| 500 | الخادم فشل |

المحتوى غالبًا **JSON**، وهو نص يشبه كائنات JavaScript، ومفاتيحه بين علامتي اقتباس مزدوجتين. \`JSON.stringify\` تحوّل الكائن إلى نص، و\`JSON.parse\` بالعكس.

\`\`\`js live
const response = await fetch('https://jsonplaceholder.typicode.com/users/1');
console.log(response.status, response.ok);

const user = await response.json();
console.log(user.name, user.address.city);
\`\`\`

## إرسال بيانات

\`\`\`js
const response = await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ productId: 42, quantity: 2 }),
});
\`\`\`

:::warning fetch لا تفشل عند 404
\`fetch\` ترمي خطأ فقط إذا لم يصل الطلب، مثل انقطاع الإنترنت. أما 404 و500 فردود وصلت. افحص \`response.ok\` بنفسك دائمًا.
:::

:::quiz
الخادم رد بـ 500. ماذا يحدث في \`const r = await fetch(url)\`؟
- [ ] يُرمى خطأ وينتقل التنفيذ إلى \`catch\`
- [x] تكمل بلا خطأ، و\`r.ok\` تساوي \`false\`
- [ ] تعيد \`null\`
> الرد وصل، حتى لو كان سيئًا. القرار لك بعد فحص \`ok\`.
:::

:::exercise js جلب المنتجات المتوفرة
اكتب \`loadProducts()\`:

1. تطلب \`/api/products\`.
2. إذا كان الرد غير ناجح، ترمي \`Error\` فيه رقم الحالة، مثل \`فشل التحميل: 500\`.
3. تعيد أسماء المنتجات التي \`stock\` عندها أكبر من صفر.

الـ API هنا وهمي ويعمل بدون إنترنت.
\`\`\`js setup
globalThis.api = { status: 200 };
globalThis.fetch = async (url) => {
  if (url !== '/api/products') return { ok: false, status: 404, json: async () => ({}) };
  return {
    ok: globalThis.api.status < 400,
    status: globalThis.api.status,
    json: async () => (globalThis.api.status < 400
      ? [{ name: 'راوتر', stock: 3 }, { name: 'كابل', stock: 0 }, { name: 'سويتش', stock: 9 }]
      : { error: 'server' }),
  };
};
\`\`\`
\`\`\`js starter
async function loadProducts() {

}

console.log(await loadProducts());
\`\`\`
\`\`\`js solution
async function loadProducts() {
  const response = await fetch('/api/products');
  if (!response.ok) throw new Error(\`فشل التحميل: \${response.status}\`);
  const products = await response.json();
  return products.filter((p) => p.stock > 0).map((p) => p.name);
}

console.log(await loadProducts());
\`\`\`
\`\`\`js check
test('الأسماء المتوفرة', async () => equal(await loadProducts(), ['راوتر', 'سويتش']))
test('ترمي خطأ فيه رقم الحالة', async () => { globalThis.api.status = 500; try { await loadProducts() } catch (e) { return e.message.includes('500') || 'الرسالة: ' + e.message } finally { globalThis.api.status = 200 } return 'لم يُرمَ خطأ مع أن الرد 500' })
\`\`\`
\`\`\`hint
الترتيب: \`fetch\`، ثم فحص \`ok\`، ثم \`json()\`، ثم \`filter\` و\`map\`.
\`\`\`
:::

:::project
مشاريع React مع Supabase تستخدم غالبًا \`supabase-js\` و\`TanStack Query\`. الأولى ترسل طلبات \`fetch\` عنك، والثانية تدير التحميل والخطأ والتخزين المؤقت. وتحت الاثنتين ما كتبته الآن.
:::
`;export{e as default};