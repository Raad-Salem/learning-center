---
title: أول برنامج Python
summary: الطباعة والمتغيرات، ولماذا المسافة في أول السطر لها معنى.
minutes: 12
---
Python سهلة القراءة، وتُستخدم في الأتمتة وتحليل البيانات والذكاء الاصطناعي والباك إند. هنا تعمل النسخة الحقيقية داخل متصفحك، وأول تشغيل يحتاج بضع ثوانٍ لتحميلها.

```python live
name = "ليلى"
age = 28

print("أهلًا", name)
print(f"بعد عشر سنوات سيكون عمرك {age + 10}")
```

- لا حاجة إلى `let` ولا فاصلة منقوطة.
- `f"..."` نص فيه تعابير بين `{ }`.
- الأسماء تُكتب `snake_case`: مثل `total_price`.
- التعليق يبدأ بـ `#`.

## المسافات هي الأقواس

```python live
temperature = 35

if temperature > 30:
    print("الجو حار")
    print("اشرب ماء")
print("هذا يُطبع دائمًا")
```

النقطتان `:` تبدآن كتلة، وأربع مسافات تعني "داخلها". إذا اختلفت المسافات ظهر `IndentationError`.

## الأنواع

```python live
print(type(5), type(5.0), type("5"), type(True), type(None))
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)
print(int("42") + 1, str(42) + "!")
```

`/` تعطي كسرًا دائمًا، و`//` قسمة بلا كسر.

:::predict
```python
x = 10
if x > 5:
    x = x + 1
x = x * 2
print(x)
```
```text answer
22
```
> السطر `x = x * 2` خارج `if` لأنه بلا مسافات، فيُنفّذ دائمًا.
:::

:::exercise python حاسبة الفاتورة
1. `price = 45` و`count = 3`.
2. `total` المجموع مع ضريبة 16%، مقرّبًا إلى منزلتين بـ `round(x, 2)`.
3. اطبع `المجموع: 156.6` باستخدام f-string.
```python starter
price = 45
count = 3

```
```python solution
price = 45
count = 3
total = round(price * count * 1.16, 2)
print(f"المجموع: {total}")
```
```python check
test("المجموع مع الضريبة", lambda: equal(total, 156.6))
test("المخرجات", lambda: equal(output.strip(), "المجموع: 156.6"))
test("استخدمت f-string", lambda: 'f"' in source or "f'" in source)
```
:::

:::note على جهازك
نزّل Python من python.org، واكتب الكود في `main.py`، وشغّله بـ `python main.py`. ولقراءة ما يكتبه المستخدم: `input("اسمك؟ ")`. جرّبها هنا أيضًا، فإذا استخدمها كودك ظهرت خانة تكتب فيها الأجوبة.
:::
