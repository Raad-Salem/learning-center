---
title: Python
summary: تحديات من أول طباعة حتى القواميس.
minutes: 50
---
## أول خطوة

:::exercise python قسّم الفاتورة
فاتورة المطعم 48، والأصدقاء 4. اطبع نصيب كل واحد، ودع Python تحسبه.
```python starter
bill = 48
friends = 4

```
```python solution
bill = 48
friends = 4
print(bill / friends)
```
```python check
test("نصيب كل واحد 12", lambda: float(output.strip().split()[-1]) == 12)
test("الحساب من المتغيرين", lambda: "/" in source and source.count("friends") >= 2)
```
:::

:::exercise python أصلح حاسبة العمر
في الكود ثلاثة أخطاء. شغّله، واقرأ كل رسالة، وأصلح خطأ في كل مرة. المطلوب أن يطبع `عمرك 25`.
```python starter
birth = "2001"
now = 2026
age = now - birth
if age > 0
print("عمرك", age)
```
```python solution
birth = 2001
now = 2026
age = now - birth
if age > 0:
    print("عمرك", age)
```
```python check
test("يطبع: عمرك 25", lambda: equal(output.strip(), "عمرك 25"))
test("العمر ما زال محسوبًا", lambda: "now - " in source)
```
:::

:::exercise python زوجي أم فردي؟
أكمل الدالة لترجع `زوجي` أو `فردي`.
```python starter
def kind(number):
    pass

print(kind(7))
```
```python solution
def kind(number):
    if number % 2 == 0:
        return "زوجي"
    return "فردي"

print(kind(7))
```
```python check
test("7 فردي", lambda: equal(kind(7), "فردي"))
test("10 زوجي", lambda: equal(kind(10), "زوجي"))
test("صفر زوجي", lambda: equal(kind(0), "زوجي"))
```
```hint
`number % 2` هو باقي القسمة على 2. إن كان صفرًا فالرقم زوجي.
```
:::

## تمرّن

:::exercise python جدول الضرب
اطبع جدول ضرب الرقم 6 من 1 إلى 10، بهذا الشكل: `6 x 1 = 6`.
```python starter
number = 6

```
```python solution
number = 6

for i in range(1, 11):
    print(f"{number} x {i} = {number * i}")
```
```python check
test("عشرة أسطر", lambda: equal(len(output.strip().splitlines()), 10))
test("السطر الأول", lambda: equal(output.strip().splitlines()[0].strip(), "6 x 1 = 6"))
test("السطر الأخير", lambda: equal(output.strip().splitlines()[-1].strip(), "6 x 10 = 60"))
```
```hint
`range(1, 11)` يعطي الأرقام من 1 إلى 10. الرقم الأخير لا يدخل.
```
:::

:::exercise python درجات الحرارة
اكتب `hot_days(temps)` لترجع عدد الأيام التي زادت حرارتها على 30.
```python starter
def hot_days(temps):
    pass

print(hot_days([28, 31, 35, 30]))
```
```python solution
def hot_days(temps):
    count = 0
    for temp in temps:
        if temp > 30:
            count = count + 1
    return count

print(hot_days([28, 31, 35, 30]))
```
```python check
test("يومان في المثال", lambda: equal(hot_days([28, 31, 35, 30]), 2))
test("30 نفسها لا تُحسب", lambda: equal(hot_days([30, 30]), 0))
test("قائمة فارغة", lambda: equal(hot_days([]), 0))
```
:::

:::exercise python دليل الهاتف
اكتب `find(book, name)` لترجع رقم الشخص من القاموس، أو `غير موجود` إن لم يكن فيه.
```python starter
def find(book, name):
    pass

phones = {"ليلى": "555-0101", "سامر": "555-0102"}
print(find(phones, "ليلى"))
print(find(phones, "كريم"))
```
```python solution
def find(book, name):
    return book.get(name, "غير موجود")

phones = {"ليلى": "555-0101", "سامر": "555-0102"}
print(find(phones, "ليلى"))
print(find(phones, "كريم"))
```
```python check
test("اسم موجود", lambda: equal(find({"أ": "1"}, "أ"), "1"))
test("اسم غير موجود", lambda: equal(find({"أ": "1"}, "ب"), "غير موجود"))
```
```hint
للقاموس دالة تعطي قيمة بديلة: `book.get(name, "البديل")`.
```
:::

## أصعب قليلًا

:::exercise python تقرير المبيعات
اكتب `report(sales)` التي تستقبل قائمة مثل `[("قلم", 2), ("دفتر", 5), ("قلم", 3)]`، وترجع قاموسًا بمجموع كل منتج: `{"قلم": 5, "دفتر": 5}`.
```python starter
def report(sales):
    pass

print(report([("قلم", 2), ("دفتر", 5), ("قلم", 3)]))
```
```python solution
def report(sales):
    totals = {}
    for name, amount in sales:
        totals[name] = totals.get(name, 0) + amount
    return totals

print(report([("قلم", 2), ("دفتر", 5), ("قلم", 3)]))
```
```python check
test("المثال", lambda: equal(report([("قلم", 2), ("دفتر", 5), ("قلم", 3)]), {"قلم": 5, "دفتر": 5}))
test("بيع واحد", lambda: equal(report([("كوب", 1)]), {"كوب": 1}))
test("بلا مبيعات", lambda: equal(report([]), {}))
```
```hint
في كل بيعة: خذ المجموع القديم للمنتج، أو صفرًا إن لم يكن موجودًا، وأضف إليه الكمية.
```
:::

:::exercise python كلمة تُقرأ من الجهتين
اكتب `mirror(text)` لترجع `True` إن كان النص يُقرأ من الجهتين بالطريقة نفسها، مثل `توت`. تجاهل المسافات، والفرق بين الحروف الإنجليزية الكبيرة والصغيرة.
```python starter
def mirror(text):
    pass

print(mirror("توت"))
```
```python solution
def mirror(text):
    clean = text.replace(" ", "").lower()
    return clean == clean[::-1]

print(mirror("توت"))
```
```python check
test("توت", lambda: equal(mirror("توت"), True))
test("بيت", lambda: equal(mirror("بيت"), False))
test("مع مسافات وحروف كبيرة", lambda: equal(mirror("Never odd or even"), True))
```
```hint
`text[::-1]` يعطي النص معكوسًا.
```
:::
