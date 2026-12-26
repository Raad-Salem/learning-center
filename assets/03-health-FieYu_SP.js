var e=`---
title: الفحص الصحي والجلسات
summary: كيف يعرف الموزّع أن خادمًا مات، ولماذا يخرج المستخدم فجأة من حسابه.
minutes: 13
---
## الفحص الصحي

الموزّع يطلب صفحة صغيرة من كل خادم كل بضع ثوانٍ:

\`\`\`js
app.get('/health', async (req, res) => {
  try {
    await db.query('select 1');
    res.status(200).send('ok');
  } catch {
    res.status(503).send('database');
  }
});
\`\`\`

بعد عدة إخفاقات متتالية يُخرج الخادم، وبعد عدة نجاحات يعيده. إخفاق واحد لا يكفي، فقد يكون بطئًا عابرًا.

:::warning لا تجعل الفحص عميقًا جدًا
إذا فحصت كل الخوادم قاعدة البيانات وتعطلت القاعدة لحظة، فسيخرجها الموزّع كلها معًا. كثيرون يفصلون: فحص "أنا حي" للموزّع، وفحص "كل ما أعتمد عليه يعمل" للمراقبة.
:::

## مشكلة الجلسة

المستخدم سجّل الدخول على الخادم A، وجلسته في ذاكرة A. الطلب التالي ذهب إلى B، وB لا يعرفه: "سجّل الدخول من جديد".

1. **Sticky sessions**: الموزّع يثبّت الزائر على خادم. سهل، لكن الجلسة تضيع إذا تعطل.
2. **تخزين مشترك**: الجلسات في Redis تراها كل الخوادم.
3. **بلا حالة**: رمز موقّع مثل JWT يحمله الزائر.

القاعدة: اجعل الخوادم **بلا حالة (stateless)**. أي خادم يستطيع خدمة أي طلب. والملفات المرفوعة إلى تخزين مشترك، لا إلى قرص الخادم.

:::quiz
المستخدمون يخرجون من حساباتهم عشوائيًا بعد إضافة خادم ثانٍ. ما السبب؟
- [ ] شهادة TLS
- [x] الجلسات محفوظة في ذاكرة كل خادم على حدة
- [ ] الفحص الصحي بطيء
> كل طلب قد يصل لخادم لا يعرف الجلسة.
:::

:::exercise js متابع الصحة
اكتب \`createMonitor({ fails, passes })\` تعيد دالة \`report(ok)\`:

- يبدأ الخادم سليمًا.
- يصبح غير سليم بعد \`fails\` إخفاقات **متتالية**.
- يعود سليمًا بعد \`passes\` نجاحات متتالية.
- كل استدعاء يعيد الحالة الحالية \`true\` أو \`false\`.
\`\`\`js starter
function createMonitor({ fails, passes }) {
  return (ok) => true;
}
\`\`\`
\`\`\`js solution
function createMonitor({ fails, passes }) {
  let healthy = true;
  let streak = 0; // نتائج متتالية تخالف الحالة الحالية
  return (ok) => {
    streak = ok === healthy ? 0 : streak + 1;
    if (streak === (healthy ? fails : passes)) {
      healthy = !healthy;
      streak = 0;
    }
    return healthy;
  };
}
\`\`\`
\`\`\`js check
const run = (config, list) => { const m = createMonitor(config); return list.map(x => m(x === 1)) }
test('إخفاقان لا يكفيان عندما المطلوب ثلاثة', () => equal(run({ fails: 3, passes: 2 }, [0, 0]), [true, true]))
test('ثلاثة متتالية تخرجه', () => equal(run({ fails: 3, passes: 2 }, [0, 0, 0]), [true, true, false]))
test('نجاح بينها يصفّر العد', () => equal(run({ fails: 3, passes: 2 }, [0, 0, 1, 0, 0]), [true, true, true, true, true]))
test('يعود بعد نجاحين', () => equal(run({ fails: 1, passes: 2 }, [0, 1, 1]), [false, false, true]))
test('إخفاق أثناء العودة يصفّر العد', () => equal(run({ fails: 1, passes: 2 }, [0, 1, 0, 1, 1]), [false, false, false, false, true]))
\`\`\`
:::
`;export{e as default};