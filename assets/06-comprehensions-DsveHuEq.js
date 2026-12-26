var e=`---
title: التحويل والتصفية
summary: قوائم في سطر واحد، والترتيب حسب مفتاح.
minutes: 12
---
ما تفعله \`map\` و\`filter\` في JavaScript يُكتب هنا كجملة:

\`\`\`python live
prices = [89, 7, 45, 12]

print([p * 2 for p in prices])             # تحويل
print([p for p in prices if p > 20])       # تصفية
print([f"{p} دينار" for p in prices if p < 50])

print({p: p > 40 for p in prices})         # قاموس
print(sum(p for p in prices if p > 20))    # بلا قائمة وسيطة
\`\`\`

اقرأها: أعطني \`p * 2\`، لكل \`p\` في \`prices\`، إذا تحقق الشرط. وإذا صارت الجملة طويلة، فالحلقة العادية أوضح.

## الترتيب حسب شيء

\`\`\`python live
products = [
    {"name": "راوتر", "price": 89, "stock": 14},
    {"name": "كابل", "price": 7, "stock": 0},
    {"name": "سويتش", "price": 45, "stock": 30},
]
by_price = sorted(products, key=lambda p: p["price"])
print([p["name"] for p in by_price])

best = max(products, key=lambda p: p["price"] * p["stock"])
print(best["name"])

names = ["ليلى", "سامر"]
ages = [28, 34]
print(dict(zip(names, ages)))
\`\`\`

:::fill
أكمل: أسماء المستخدمين النشطين بحروف كبيرة.
\`\`\`python
active = [u["name"].upper() [[for]] u [[in]] users [[if]] u["active"]]
\`\`\`
> الناتج أولًا، ثم الحلقة، ثم الشرط.
:::

:::exercise python تقرير الدرجات
من \`students\` أنشئ:

1. \`passed\`: أسماء من درجتهم 50 أو أكثر، مرتبة من الأعلى درجة للأقل.
2. \`average\`: متوسط كل الدرجات مقرّبًا إلى منزلة واحدة.
3. \`grades\`: قاموس من الاسم إلى الدرجة.
\`\`\`python starter
students = [("ليلى", 91), ("سامر", 45), ("نور", 78), ("هبة", 50)]

\`\`\`
\`\`\`python solution
students = [("ليلى", 91), ("سامر", 45), ("نور", 78), ("هبة", 50)]
ranked = sorted(students, key=lambda s: s[1], reverse=True)
passed = [name for name, grade in ranked if grade >= 50]
average = round(sum(grade for _, grade in students) / len(students), 1)
grades = {name: grade for name, grade in students}
\`\`\`
\`\`\`python check
test("الناجحون بالترتيب", lambda: equal(passed, ["ليلى", "نور", "هبة"]))
test("المتوسط", lambda: equal(average, 66.0))
test("القاموس", lambda: equal(grades, {"ليلى": 91, "سامر": 45, "نور": 78, "هبة": 50}))
\`\`\`
:::
`;export{e as default};