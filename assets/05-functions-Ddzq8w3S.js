var e=`---
title: الدوال
summary: القيم الافتراضية والأسماء، وتوثيق الأنواع.
minutes: 13
---
\`\`\`python live
def add_tax(price: float, rate: float = 0.16) -> float:
    """يعيد السعر بعد إضافة الضريبة."""
    return round(price * (1 + rate), 2)

print(add_tax(100))
print(add_tax(100, rate=0.04))   # بالاسم، أوضح
\`\`\`

- الأنواع \`price: float\` للتوثيق وللمحرر. Python لا تفرضها عند التشغيل.
- دالة بلا \`return\` تعيد \`None\`.
- يمكن إعادة أكثر من قيمة: \`return low, high\`.

\`\`\`python live
def stats(*numbers, **options):
    print(numbers, options)
    return min(numbers), max(numbers)

low, high = stats(4, 9, 1, label="درجات")
print(low, high)

double = lambda n: n * 2     # دالة من سطر واحد
print(double(21))
\`\`\`

\`*numbers\` تجمع القيم في tuple، و\`**options\` تجمع المسمّاة في قاموس.

:::warning قيمة افتراضية قابلة للتعديل
\`\`\`python
def add(item, items=[]):   # القائمة تُنشأ مرة واحدة فقط!
    items.append(item)
    return items
\`\`\`
كل الاستدعاءات تتشارك نفس القائمة. الصحيح \`items=None\`، ثم \`if items is None: items = []\`.
:::

:::predict
\`\`\`python
def add(item, items=[]):
    items.append(item)
    return items

add("أ")
print(len(add("ب")))
\`\`\`
\`\`\`text answer
2
\`\`\`
> القائمة الافتراضية بقيت من الاستدعاء الأول.
:::

:::exercise python فاحص كلمة السر
اكتب \`check_password(password, min_length=8)\` تعيد **قائمة** بالمشاكل:

- أقصر من الحد: \`"قصيرة"\`
- بلا أرقام: \`"بلا أرقام"\`
- بلا حروف كبيرة: \`"بلا حروف كبيرة"\`

كلمة سليمة تعيد \`[]\`. الترتيب كما في الأعلى.
\`\`\`python starter
def check_password(password, min_length=8):
    problems = []

    return problems
\`\`\`
\`\`\`python solution
def check_password(password, min_length=8):
    problems = []
    if len(password) < min_length:
        problems.append("قصيرة")
    if not any(c.isdigit() for c in password):
        problems.append("بلا أرقام")
    if not any(c.isupper() for c in password):
        problems.append("بلا حروف كبيرة")
    return problems
\`\`\`
\`\`\`python check
test("كلمة سليمة", lambda: equal(check_password("Network2026"), []))
test("كل المشاكل", lambda: equal(check_password("abc"), ["قصيرة", "بلا أرقام", "بلا حروف كبيرة"]))
test("مشكلة واحدة", lambda: equal(check_password("network2026"), ["بلا حروف كبيرة"]))
test("الحد قابل للتغيير", lambda: equal(check_password("Ab1", min_length=3), []))
\`\`\`
\`\`\`hint
\`"5".isdigit()\` و\`"A".isupper()\`. و\`any(...)\` تعيد \`True\` إذا تحقق الشرط مرة واحدة على الأقل.
\`\`\`
:::
`;export{e as default};