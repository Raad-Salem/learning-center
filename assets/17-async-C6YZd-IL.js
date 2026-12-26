var e=`---
title: العمل غير المتزامن
summary: لماذا لا تنتظر JavaScript، وكيف تنتظر أنت بـ async وawait.
minutes: 18
---
جلب بيانات من خادم قد يأخذ ثانية. لو انتظرت الصفحة لتجمّد كل شيء. لذلك تبدأ JavaScript العمل، وتكمل، ثم تعود عندما يجهز الناتج.

\`\`\`js live
console.log('أ');
setTimeout(() => console.log('ب، بعد نصف ثانية'), 500);
console.log('ج');
\`\`\`

## الوعد Promise

كائن يمثل ناتجًا سيأتي لاحقًا. حالته: معلّق، أو ناجح، أو فاشل. و\`await\` تنتظره:

\`\`\`js live
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function makeCoffee() {
  console.log('نغلي الماء…');
  await wait(400);
  console.log('نصب القهوة…');
  await wait(400);
  return 'قهوة جاهزة';
}

const result = await makeCoffee();
console.log(result);
\`\`\`

- \`await\` تعمل داخل دالة \`async\` (وفي أعلى الـ modules).
- دالة \`async\` تعيد **دائمًا** Promise.
- فشل الـ Promise يصبح خطأ عاديًا تلتقطه بـ \`try/catch\`.

## بالتتابع أم معًا؟

\`\`\`js live
const wait = (ms, value) => new Promise((done) => setTimeout(() => done(value), ms));

let start = Date.now();
await wait(300); await wait(300);
console.log('بالتتابع', Math.round((Date.now() - start) / 100) * 100);

start = Date.now();
const both = await Promise.all([wait(300, 'المستخدم'), wait(300, 'الطلبات')]);
console.log('معًا', Math.round((Date.now() - start) / 100) * 100, both);
\`\`\`

إذا لم يعتمد طلب على نتيجة الآخر، فابدأهما معًا.

:::predict
\`\`\`js
async function load() {
  console.log('2');
  await null;
  console.log('4');
}
console.log('1');
load();
console.log('3');
\`\`\`
\`\`\`text answer
1
2
3
4
\`\`\`
> \`load\` تعمل فورًا حتى أول \`await\`، ثم تعطي الدور لبقية الكود، وتكمل بعده.
:::

:::warning نسيان await
\`const user = getUser();\` بلا \`await\` تعطيك \`Promise {}\` لا المستخدم، و\`user.name\` تكون \`undefined\`. إذا رأيت هذا فابحث عن \`await\` ناقصة.
:::

:::exercise js إعادة المحاولة
اكتب \`retry(task, times)\`:

- \`task\` دالة تعيد Promise وقد تفشل.
- إذا نجحت، أعد ناتجها.
- إذا فشلت، حاول ثانية حتى تصل إلى \`times\` محاولات.
- إذا فشلت كلها، ارمِ آخر خطأ.
\`\`\`js starter
async function retry(task, times) {

}
\`\`\`
\`\`\`js solution
async function retry(task, times) {
  let lastError;
  for (let i = 0; i < times; i++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}
\`\`\`
\`\`\`js check
const failing = (n) => { let calls = 0; const f = async () => { calls++; if (calls <= n) throw new Error('فشل ' + calls); return 'نجح' }; f.calls = () => calls; return f }
test('نجاح من أول مرة بلا تكرار', async () => { const t = failing(0); return equal([await retry(t, 3), t.calls()], ['نجح', 1]) })
test('نجاح في المحاولة الثالثة', async () => { const t = failing(2); return equal([await retry(t, 3), t.calls()], ['نجح', 3]) })
test('يرمي آخر خطأ بعد كل المحاولات', async () => { const t = failing(9); try { await retry(t, 3) } catch (e) { return equal([e.message, t.calls()], ['فشل 3', 3]) } return 'لم يُرمَ خطأ' })
\`\`\`
\`\`\`hint
\`return await task()\` داخل \`try\`. بدون \`await\` لن يلتقط \`catch\` الفشل.
\`\`\`
:::
`;export{e as default};