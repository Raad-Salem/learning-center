---
title: الشروط
summary: اتخاذ القرار بـ if، والمقارنة بـ ===، والقيم التي تعامل كأنها false.
minutes: 15
---
```js live
const age = 17;

if (age >= 18) {
  console.log('يمكنك التسجيل');
} else if (age >= 16) {
  console.log('تحتاج موافقة ولي الأمر');
} else {
  console.log('غير مسموح');
}
```

يُنفّذ أول شرط صحيح فقط، ثم يخرج من السلسلة كلها.

## المقارنة

استخدم `===` و`!==` دائمًا. أما `==` فتحوّل الأنواع قبل المقارنة وتعطي نتائج غريبة: `0 == ''` صحيحة!

## دمج الشروط

- `&&` كلاهما صحيح
- `||` واحد يكفي
- `!` العكس

## القيم الكاذبة

ست قيم تعامل كأنها `false` داخل `if`: `false` و`0` و`''` و`null` و`undefined` و`NaN`. كل ما عداها صحيح، حتى `'0'` و`[]`.

## اختصارات ستراها كل يوم في React

```js live
const user = { name: 'نور', city: null, points: 0 };

// شرط ؟ قيمة : قيمة أخرى
const label = user.points > 0 ? 'نشط' : 'جديد';
console.log(label);

// ?? تستخدم البديل إذا كانت القيمة null أو undefined فقط
console.log(user.city ?? 'غير محددة');
console.log(user.points ?? 10);  // 0 قيمة حقيقية، فتبقى
console.log(user.points || 10);  // || تعتبر 0 كاذبة

// ?. لا تنهار إذا كان ما قبلها غير موجود
console.log(user.address?.street);
```

:::quiz
منتج كميته `0`. أي سطر يعرض الكمية الصحيحة؟
- [ ] `stock || 'غير معروف'`
- [x] `stock ?? 'غير معروف'`
- [ ] `stock && 'غير معروف'`
> `||` ترى الصفر كاذبًا فتعرض "غير معروف". أما `??` فتهتم بـ `null` و`undefined` فقط.
:::

:::exercise js سعر الشحن
احسب `shipping` حسب القواعد بالترتيب:

- المجموع 50 أو أكثر: الشحن `0`
- المدينة `عمّان`: الشحن `2`
- غير ذلك: `4`

استخدم `let` ثم `if` و`else if` و`else`.
```js starter
const total = 35;
const city = 'عمّان';
let shipping;

```
```js solution
const total = 35;
const city = 'عمّان';
let shipping;

if (total >= 50) {
  shipping = 0;
} else if (city === 'عمّان') {
  shipping = 2;
} else {
  shipping = 4;
}
```
```js check
const run = (t, c) => {
  const code = source.replace(/const total\s*=.*/, `const total = ${t};`).replace(/const city\s*=.*/, `const city = '${c}';`);
  return new Function(code + '\n;return shipping;')();
};
test('35 في عمّان: الشحن 2', () => equal(shipping, 2))
test('50 بالضبط: مجاني', () => equal(run(50, 'إربد'), 0))
test('80 في عمّان: مجاني', () => equal(run(80, 'عمّان'), 0))
test('20 في إربد: الشحن 4', () => equal(run(20, 'إربد'), 4))
```
```hint
ابدأ بشرط المجموع، لأنه يتغلب على المدينة.
```
:::

:::project
في React ستكتب `{isLoading ? <Spinner /> : <List />}` و`{user && <Avatar user={user} />}`. وانتبه: `{count && <Badge />}` تعرض الرقم 0 على الشاشة عندما يكون العدد صفرًا. الأسلم `{count > 0 && <Badge />}`.
:::
