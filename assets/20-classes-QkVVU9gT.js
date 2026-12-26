var e=`---
title: الأصناف
summary: قالب ينشئ كائنات متشابهة لها بيانات وسلوك.
minutes: 13
---
\`\`\`js live
class Account {
  #balance = 0; // خاص: لا يُقرأ من الخارج

  constructor(owner) {
    this.owner = owner;
  }

  deposit(amount) {
    if (amount <= 0) throw new Error('المبلغ يجب أن يكون موجبًا');
    this.#balance += amount;
    return this;
  }

  get balance() {
    return this.#balance;
  }

  static compare(a, b) {
    return b.balance - a.balance;
  }
}

const account = new Account('ليلى');
account.deposit(50).deposit(20);
console.log(account.owner, account.balance);
\`\`\`

- \`constructor\` يعمل عند \`new\`.
- \`this\` هو الكائن الذي أُنشئ.
- \`get\` تجعل الدالة تُقرأ مثل خاصية.
- \`static\` تتبع الصنف نفسه لا كائناته.

## الوراثة

\`\`\`js live
class Device {
  constructor(name) { this.name = name; }
  describe() { return \`جهاز \${this.name}\`; }
}

class Router extends Device {
  constructor(name, ports) {
    super(name); // قبل استخدام this
    this.ports = ports;
  }
  describe() { return \`\${super.describe()} فيه \${this.ports} منافذ\`; }
}

const router = new Router('AX3000', 4);
console.log(router.describe());
console.log(router instanceof Device);
\`\`\`

في كود React الحديث نادرًا ما تكتب صنفًا، فالدوال تكفي. لكنك ستقابلها في المكتبات، وفي Java، وفي الأخطاء المخصصة: \`class NotFoundError extends Error\`.

:::quiz
ما وظيفة \`super(name)\` في \`Router\`؟
- [ ] تنشئ \`Device\` منفصلًا
- [x] تشغّل \`constructor\` الصنف الأب على نفس الكائن
- [ ] تستدعي \`describe\`
> بدونها لا يكتمل بناء الكائن، واستخدام \`this\` قبلها يسبب خطأ.
:::

:::exercise js عدّاد بحدود
اكتب الصنف \`Counter\`:

- \`new Counter(max)\` يبدأ من 0.
- \`increase()\` تزيد واحدًا ولا تتجاوز \`max\`.
- \`value\` قراءة فقط: محاولة تعديلها من الخارج لا تغيّر العدد.
- \`isFull\` قيمتها \`true\` عند الوصول إلى الحد.
\`\`\`js starter
class Counter {

}
\`\`\`
\`\`\`js solution
class Counter {
  #value = 0;

  constructor(max) {
    this.max = max;
  }

  increase() {
    if (this.#value < this.max) this.#value++;
  }

  get value() {
    return this.#value;
  }

  get isFull() {
    return this.#value === this.max;
  }
}
\`\`\`
\`\`\`js check
test('يبدأ من صفر', () => equal(new Counter(2).value, 0))
test('يزيد ولا يتجاوز الحد', () => { const c = new Counter(2); c.increase(); c.increase(); c.increase(); return equal(c.value, 2) })
test('\`isFull\`', () => { const c = new Counter(1); const before = c.isFull; c.increase(); return before === false && c.isFull === true })
test('لا يمكن تعديل القيمة من الخارج', () => { const c = new Counter(5); c.increase(); try { c.value = 99 } catch {} return equal(c.value, 1) })
\`\`\`
\`\`\`hint
حقل خاص \`#value\` مع \`get value()\` وبدون \`set\`.
\`\`\`
:::
`;export{e as default};