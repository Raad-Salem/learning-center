var e=`---
title: سرعة الاستجابة
summary: المتصفح يفعل شيئًا واحدًا في كل لحظة. لا تشغله طويلًا.
minutes: 14
---
كود JavaScript والرسم والاستجابة للضغط كلها على **خيط واحد**. دالة تعمل نصف ثانية تجمّد كل شيء نصف ثانية. أي مهمة أطول من 50 جزءًا من الألف اسمها long task.

## الحلول بالترتيب

1. **لا تفعله**: هل تحتاج رسم 5000 صف؟ اعرض 50، أو ارسم الظاهر فقط (virtualization).
2. **افعله أقل**: debounce للبحث، و\`Set\` أو \`Map\` بدل بحث داخل بحث.
3. **قسّمه**: أعطِ المتصفح فرصة بين الأجزاء.
4. **انقله**: Web Worker يعمل على خيط آخر.

\`\`\`html live
<button id="block">عمل ثقيل دفعة واحدة</button>
<button id="split">نفسه مقسّمًا</button>
<input placeholder="حاول الكتابة أثناء العمل" aria-label="نص">
<p id="out"></p>
<script>
  const busy = (ms) => { const end = performance.now() + ms; while (performance.now() < end); };
  const out = document.querySelector('#out');

  document.querySelector('#block').onclick = () => { busy(2000); out.textContent = 'انتهى'; };
  document.querySelector('#split').onclick = async () => {
    for (let i = 1; i <= 100; i++) {
      busy(20);
      out.textContent = i + '%';
      await new Promise((r) => setTimeout(r)); // دع المتصفح يرسم ويستجيب
    }
  };
<\/script>
\`\`\`

اضغط الأول وحاول الكتابة، ثم الثاني.

## في React

- المكوّن يُعاد رسمه عند تغيّر حالته أو رسم أبيه. وهذا سريع غالبًا.
- انقل الحالة لأقرب مكان يحتاجها، فلا يُعاد رسم الصفحة كلها مع كل حرف.
- \`useDeferredValue\` يبقي الحقل سريعًا ويؤخر القائمة الثقيلة.
- React Compiler يضيف التخزين عنك. قبل كتابة \`memo\` و\`useMemo\` يدويًا، قِس بـ React Profiler.

:::quiz
البحث داخل 10 آلاف منتج يجمّد الحقل مع كل حرف. ما أول حل؟
- [ ] خادم أقوى
- [x] debounce أو \`useDeferredValue\`، وعرض أول 50 نتيجة
- [ ] إضافة \`loading="lazy"\`
> المشكلة في المتصفح: عمل كثير مع كل ضغطة.
:::

:::exercise js من بطيء إلى سريع
\`joinSlow\` تربط كل طلب باسم زبونه ببحث داخل بحث. اكتب \`joinFast\` بنفس النتيجة، بمرور واحد على الزبائن وواحد على الطلبات. استخدم \`Map\`.
\`\`\`js starter
const joinSlow = (orders, customers) =>
  orders.map((o) => ({ ...o, name: customers.find((c) => c.id === o.customerId)?.name ?? 'محذوف' }));

function joinFast(orders, customers) {

}
\`\`\`
\`\`\`js solution
const joinSlow = (orders, customers) =>
  orders.map((o) => ({ ...o, name: customers.find((c) => c.id === o.customerId)?.name ?? 'محذوف' }));

function joinFast(orders, customers) {
  const names = new Map(customers.map((c) => [c.id, c.name]));
  return orders.map((o) => ({ ...o, name: names.get(o.customerId) ?? 'محذوف' }));
}
\`\`\`
\`\`\`js check
const customers = Array.from({ length: 3000 }, (_, i) => ({ id: i, name: 'زبون ' + i }))
const orders = Array.from({ length: 6000 }, (_, i) => ({ id: i, customerId: (i * 7) % 3100 }))
const time = (f) => { const s = performance.now(); f(); return performance.now() - s }
test('نفس النتيجة تمامًا', () => equal(joinFast(orders.slice(0, 500), customers), joinSlow(orders.slice(0, 500), customers)))
test('أسرع خمس مرات على الأقل', () => { const slow = time(() => joinSlow(orders, customers)); const fast = time(() => joinFast(orders, customers)); return fast * 5 < slow || \`البطيئة \${slow.toFixed(1)} والجديدة \${fast.toFixed(1)}\` })
\`\`\`
:::
`;export{e as default};