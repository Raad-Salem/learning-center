---
title: النصوص
summary: دمج المتغيرات داخل النص، والبحث والقص والتنظيف.
minutes: 13
---
النص بين `'` أو `"` أو `` ` ``. الأخيرة أقواها، لأنها تسمح بوضع أي تعبير داخل `${}`:

```js live
const name = 'ليلى';
const items = 3;

console.log('أهلًا ' + name + '، عندك ' + items + ' منتجات');
console.log(`أهلًا ${name}، عندك ${items} منتجات`);
console.log(`المجموع: ${items * 15}`);
```

## أدوات النص

```js live
const email = '  Laila@Example.com ';

const clean = email.trim().toLowerCase();
console.log(clean);
console.log(clean.length);
console.log(clean.includes('@'));
console.log(clean.split('@'));
console.log(clean.replaceAll('l', 'L'));
console.log(clean.slice(0, 5));   // من 0 حتى قبل 5
console.log(clean[0], clean.at(-1));
```

العد يبدأ من **صفر**: أول حرف رقمه 0.

:::warning النص لا يتغير
`email.trim()` لا تعدّل `email`، بل تعطيك نصًا جديدًا. إذا لم تخزّن الناتج فقد ضاع.
:::

:::predict
```js
const city = 'amman';
city.toUpperCase();
console.log(city);
```
```text answer
amman
```
> `toUpperCase` أعادت نصًا جديدًا لم يستخدمه أحد، و`city` بقيت كما هي.
:::

:::exercise js اسم مستخدم من البريد
عندك `email` فيه مسافات وحروف كبيرة. أنشئ:

1. `clean`: بلا مسافات في الطرفين، وبحروف صغيرة.
2. `username`: الجزء قبل `@`.
3. `greeting`: النص `أهلًا sami_99` باستخدام `${}`.
```js starter
const email = '  Sami_99@Mail.com  ';

```
```js solution
const email = '  Sami_99@Mail.com  ';
const clean = email.trim().toLowerCase();
const username = clean.split('@')[0];
const greeting = `أهلًا ${username}`;
```
```js check
test('`clean` نظيف', () => equal(clean, 'sami_99@mail.com'))
test('`username` قبل العلامة', () => equal(username, 'sami_99'))
test('`greeting` صحيحة', () => equal(greeting, 'أهلًا sami_99'))
test('استخدمت `${}`', () => source.includes('${'))
```
```hint
`split('@')` تعطي قائمة من جزأين، والأول رقمه `[0]`.
```
:::
