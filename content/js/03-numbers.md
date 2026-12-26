---
title: الأرقام والعمليات
summary: الحساب والباقي والتقريب، ولماذا 0.1 + 0.2 ليست 0.3.
minutes: 12
---
| العملية | المثال | الناتج |
|---|---|---|
| جمع وطرح وضرب وقسمة | `7 / 2` | `3.5` |
| باقي القسمة | `7 % 2` | `1` |
| أُس | `2 ** 10` | `1024` |

باقي القسمة مفيد جدًا: `n % 2 === 0` تعني أن العدد زوجي.

الأولويات كما في الرياضيات، والأقواس توضّح قصدك: `(price + tax) * count`.

## اختصارات

```js live
let score = 10;
score += 5;   // score = score + 5
score++;      // زيادة واحد
console.log(score);

console.log(Math.round(4.6), Math.floor(4.6), Math.ceil(4.1));
console.log(Math.max(3, 9, 5));
console.log((12.5).toFixed(2)); // نص: '12.50'
```

## مفاجأتان

```js live
console.log(0.1 + 0.2);
console.log(Number('28'), Number('28 دينار'));
```

1. الكسور تُخزّن بالنظام الثنائي، فبعضها تقريبي. للنقود، احسب بالقرش أو الفلس (أعداد صحيحة) ثم اقسم عند العرض.
2. `NaN` تعني "ليس رقمًا"، وتظهر عند فشل التحويل. افحصها بـ `Number.isNaN(x)`، لأن `NaN === NaN` نتيجتها `false`.

:::predict
```js
console.log(17 % 5);
console.log(10 - 2 * 3);
console.log('5' * 2);
```
```text answer
2
4
10
```
> الضرب قبل الطرح. و`*` تحوّل النص إلى رقم، أما `+` فتلصق النصوص: `'5' + 2` تعطي `'52'`.
:::

:::exercise js من دقائق إلى ساعات
فيلم مدته `minutes = 135`. احسب:

1. `hours`: عدد الساعات الكاملة (2).
2. `rest`: الدقائق الباقية (15).
3. اطبع النتيجة بالشكل `2:15`.

يجب أن يعمل الكود لو تغيّر الرقم.
```js starter
const minutes = 135;

```
```js solution
const minutes = 135;
const hours = Math.floor(minutes / 60);
const rest = minutes % 60;

console.log(hours + ':' + rest);
```
```js check
test('الساعات الكاملة', () => equal(hours, 2))
test('الدقائق الباقية', () => equal(rest, 15))
test('المخرجات `2:15`', () => equal(logs.at(-1), '2:15'))
test('حسبتها من `minutes`', () => /hours\s*=.*minutes/.test(source) && /rest\s*=.*(minutes|hours)/.test(source))
```
```hint
`135 / 60` تساوي 2.25. أي دالة من `Math` تحذف الكسر للأسفل؟
```
```hint
الدقائق الباقية هي باقي القسمة على 60.
```
:::
