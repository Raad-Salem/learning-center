---
title: المتغيرات والأنواع
summary: تسمية القيم بـ const وlet، والأنواع الأساسية التي ستراها كل يوم.
minutes: 13
---
المتغير اسم تعطيه لقيمة حتى تستخدمها لاحقًا.

```js live
const price = 28;
let quantity = 2;
quantity = 3;

console.log(price * quantity);
```

- `const`: لا يمكن إعادة تعيينه. **ابدأ به دائمًا.**
- `let`: عندما تحتاج فعلًا أن تتغير القيمة.
- `var`: الطريقة القديمة، ولها سلوك مربك. ستراها في كود قديم، فلا تكتبها.

الأسماء تُكتب عادة بأسلوب camelCase: `firstName`، `totalPrice`. اختر اسمًا يشرح نفسه، فـ `daysLeft` أفضل من `d`.

## الأنواع

```js live
console.log(typeof 'نص');       // string
console.log(typeof 42);         // number، ومثله 3.14
console.log(typeof true);       // boolean: إما true أو false
console.log(typeof undefined);  // متغير بلا قيمة بعد
console.log(typeof null);       // object! خطأ تاريخي في اللغة
console.log(typeof { a: 1 });   // object
```

الفرق بين `undefined` و`null`: الأولى تعني "لم تُعطَ قيمة"، والثانية يضعها المبرمج ليقول "لا يوجد".

:::warning const لا تجمّد المحتوى
`const user = { name: 'ليلى' }` تمنع `user = شيء آخر`، لكنها لا تمنع `user.name = 'نور'`. الاسم ثابت، أما محتوى الكائن فقابل للتغيير.
:::

:::quiz
أي سطر يسبب خطأ؟
- [ ] `let a = 1; a = 2;`
- [x] `const b = 1; b = 2;`
- [ ] `let c;`
- [ ] `const d = 1;`
> `const` لا تقبل إعادة التعيين، والنتيجة `TypeError: Assignment to constant variable`.
:::

:::exercise js فاتورة بسيطة
1. عرّف `price` بقيمة 45 و`count` بقيمة 4، ولن تتغيرا.
2. عرّف `total` وقيمتها السعر ضرب العدد.
3. عرّف `isBig` وقيمتها `true` إذا كان المجموع أكبر من 100. المقارنة `total > 100` تعطي القيمة مباشرة.
4. اطبع `total` ثم `isBig`.
```js starter
const price = 45;

```
```js solution
const price = 45;
const count = 4;
const total = price * count;
const isBig = total > 100;

console.log(total);
console.log(isBig);
```
```js check
test('`count` يساوي 4', () => equal(count, 4))
test('`total` محسوبة من المتغيرين', () => equal(total, 180))
test('`isBig` قيمة منطقية صحيحة', () => isBig === true)
test('طبعت القيمتين', () => equal(logs, ['180', 'true']))
test('لم تستخدم `var`', () => !/\bvar\b/.test(source))
```
```hint
`isBig` لا تحتاج `if`. اكتب `const isBig = total > 100;`.
```
:::
