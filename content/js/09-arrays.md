---
title: المصفوفات
summary: قائمة قيم مرتبة: القراءة والإضافة والحذف والبحث.
minutes: 12
---
```js live
const cart = ['راوتر', 'كابل'];

console.log(cart[0], cart.at(-1), cart.length);

cart.push('سويتش');      // إضافة في النهاية
cart.unshift('كاميرا');  // إضافة في البداية
console.log(cart);

const last = cart.pop(); // حذف من النهاية وإعادة المحذوف
console.log(last, cart);

console.log(cart.includes('كابل'), cart.indexOf('كابل'));
```

العد يبدأ من 0، وآخر رقم هو `length - 1`. وقراءة رقم غير موجود تعطي `undefined` بلا خطأ.

## تعديل الأصل أم نسخة؟

هذا أهم ما في الدرس، خصوصًا قبل React:

| تعدّل المصفوفة نفسها | تعيد مصفوفة جديدة |
|---|---|
| `push` `pop` `shift` `unshift` | `[...cart, 'جديد']` |
| `splice` | `slice` و`filter` |
| `sort` `reverse` | `toSorted` `toReversed` |

```js live
const original = [3, 1, 2];
const sorted = original.toSorted((a, b) => a - b);
console.log(original, sorted);

const copy = [...original, 9];
console.log(original.length, copy.length);
```

:::warning ترتيب الأرقام
`[10, 9, 1].sort()` تعطي `[1, 10, 9]`، لأن الترتيب الافتراضي أبجدي. مرّر دالة مقارنة: `(a, b) => a - b` تصاعديًا، و`(a, b) => b - a` تنازليًا.
:::

:::predict
```js
const a = [1, 2];
const b = a;
b.push(3);
console.log(a.length);
```
```text answer
3
```
> `b = a` لا تنسخ. الاسمان يشيران لنفس المصفوفة. للنسخ اكتب `[...a]`.
:::

:::exercise js قائمة تشغيل
من `songs`، وبدون تغييرها، أنشئ:

1. `withNew`: نفس الأغاني مع `'Nassam'` في النهاية.
2. `topTwo`: أول أغنيتين فقط.
3. `sorted`: الأغاني مرتبة أبجديًا.
```js starter
const songs = ['Zahra', 'Bint', 'Kifak'];

```
```js solution
const songs = ['Zahra', 'Bint', 'Kifak'];
const withNew = [...songs, 'Nassam'];
const topTwo = songs.slice(0, 2);
const sorted = songs.toSorted();
```
```js check
test('`withNew`', () => equal(withNew, ['Zahra', 'Bint', 'Kifak', 'Nassam']))
test('`topTwo`', () => equal(topTwo, ['Zahra', 'Bint']))
test('`sorted`', () => equal(sorted, ['Bint', 'Kifak', 'Zahra']))
test('المصفوفة الأصلية لم تتغير', () => equal(songs, ['Zahra', 'Bint', 'Kifak']))
```
```hint
`sort` تغيّر الأصل. استخدم `toSorted`، أو انسخ أولًا: `[...songs].sort()`.
```
:::
