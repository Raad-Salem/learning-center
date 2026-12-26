var e=`---
title: أدوات المتصفح
summary: الحفظ على الجهاز، والتواريخ، والعنوان، وتأخير التنفيذ.
minutes: 14
---
## localStorage

يحفظ نصوصًا تبقى بعد إغلاق المتصفح. الكائنات تحتاج JSON:

\`\`\`js
localStorage.setItem('settings', JSON.stringify({ theme: 'dark' }));
const settings = JSON.parse(localStorage.getItem('settings') ?? '{}');
\`\`\`

تقدّمك في هذا الموقع محفوظ بنفس الطريقة، على جهازك فقط. ولا تحفظ فيه كلمات سر، فأي سكربت في الصفحة يستطيع قراءته.

## التواريخ والأرقام

\`\`\`js live
const date = new Date('2026-03-31T18:00:00');

console.log(date.getFullYear(), date.getMonth()); // الأشهر من 0
console.log(new Intl.DateTimeFormat('ar-JO', { dateStyle: 'full' }).format(date));
console.log(new Intl.NumberFormat('ar-JO', { style: 'currency', currency: 'JOD' }).format(1250));

const day = 24 * 60 * 60 * 1000;
console.log((new Date('2026-04-10') - new Date('2026-04-01')) / day, 'أيام');
\`\`\`

## العنوان

\`\`\`js live
const url = new URL('https://example.com/shop?category=router&page=2');
console.log(url.pathname);
console.log(url.searchParams.get('category'));
url.searchParams.set('page', 3);
console.log(url.href);
\`\`\`

## التأخير الذكي debounce

البحث أثناء الكتابة يرسل طلبًا مع كل حرف. الـ debounce ينتظر حتى يتوقف المستخدم:

\`\`\`js live
function debounce(run, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => run(...args), ms);
  };
}

const search = debounce((text) => console.log('طلب واحد:', text), 300);
search('ر'); search('را'); search('راوتر');
\`\`\`

:::predict
\`\`\`js
console.log(typeof JSON.stringify({ a: 1 }));
console.log(new Date(2026, 0, 15).getMonth());
\`\`\`
\`\`\`text answer
string
0
\`\`\`
> \`stringify\` تعطي نصًا دائمًا. والشهر 0 هو كانون الثاني (يناير).
:::

:::exercise js مخزن آمن
\`storage\` كائن يشبه \`localStorage\`. اكتب:

1. \`save(key, value)\`: تحفظ أي قيمة كـ JSON.
2. \`load(key, fallback)\`: تعيد القيمة، أو \`fallback\` إذا كانت غير موجودة أو تالفة.
\`\`\`js setup
const data = new Map();
globalThis.storage = {
  getItem: (key) => (data.has(key) ? data.get(key) : null),
  setItem: (key, value) => data.set(key, String(value)),
};
\`\`\`
\`\`\`js starter
function save(key, value) {

}

function load(key, fallback) {

}
\`\`\`
\`\`\`js solution
function save(key, value) {
  storage.setItem(key, JSON.stringify(value));
}

function load(key, fallback) {
  const text = storage.getItem(key);
  if (text === null) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}
\`\`\`
\`\`\`js check
test('حفظ كائن وقراءته', () => { save('cart', { items: [1, 2] }); return equal(load('cart', null), { items: [1, 2] }) })
test('مفتاح غير موجود يعيد البديل', () => equal(load('nope', 'بديل'), 'بديل'))
test('بيانات تالفة تعيد البديل', () => { storage.setItem('bad', '{oops'); return equal(load('bad', []), []) })
test('القيمة 0 لا تُستبدل', () => { save('n', 0); return equal(load('n', 5), 0) })
\`\`\`
:::
`;export{e as default};