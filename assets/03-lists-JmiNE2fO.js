var e=`---
title: القوائم والنصوص
summary: القص والإضافة والترتيب، والفرق بين القائمة والـ tuple.
minutes: 14
---
\`\`\`python live
cart = ["راوتر", "كابل", "سويتش"]

print(cart[0], cart[-1], len(cart))
print(cart[0:2], cart[::-1])     # من 0 إلى قبل 2، ثم معكوسة

cart.append("كاميرا")
cart.insert(0, "بطارية")
cart.remove("كابل")
last = cart.pop()
print(cart, last)
print("راوتر" in cart)

numbers = [5, 2, 9]
print(sorted(numbers), numbers)  # نسخة جديدة
numbers.sort(reverse=True)       # تعديل الأصل
print(numbers, sum(numbers), max(numbers))
\`\`\`

## النصوص

\`\`\`python live
text = "  Laila,Sami,Noor  "
names = text.strip().split(",")
print(names)
print(" و".join(names))
print(names[0].lower(), names[0].startswith("La"), len(names[0]))
\`\`\`

النص نفسه لا يتغير، وكل دالة تعيد نصًا جديدًا. والقص \`[a:b]\` يعمل على النص كما يعمل على القائمة.

## tuple

\`\`\`python live
point = (31.95, 35.93)   # لا يمكن تعديلها
lat, lng = point         # تفكيك
print(lat)

a, b = 1, 2
a, b = b, a              # تبديل
print(a, b)
\`\`\`

استخدمها لمجموعة ثابتة من القيم المختلفة، مثل إحداثيات.

:::predict
\`\`\`python
a = [1, 2]
b = a
b.append(3)
c = a[:]
c.append(4)
print(a)
\`\`\`
\`\`\`text answer
[1, 2, 3]
\`\`\`
> \`b\` هي نفس القائمة، و\`a[:]\` نسخة منفصلة.
:::

:::exercise python ترتيب الأسماء
من \`raw\` أنشئ \`names\`: قائمة أسماء بلا مسافات حولها، وبلا فراغات، وكل اسم يبدأ بحرف كبير، ومرتبة أبجديًا.

الناتج: \`['Laila', 'Noor', 'Sami']\`
\`\`\`python starter
raw = " sami, laila ,, NOOR "

\`\`\`
\`\`\`python solution
raw = " sami, laila ,, NOOR "
names = []
for part in raw.split(","):
    name = part.strip()
    if name:
        names.append(name.capitalize())
names.sort()
\`\`\`
\`\`\`python check
test("الأسماء نظيفة ومرتبة", lambda: equal(names, ["Laila", "Noor", "Sami"]))
test("مبنية من raw", lambda: "raw" in source.split("\\n", 1)[1])
\`\`\`
\`\`\`hint
\`split(",")\` ثم \`strip()\` لكل جزء، وتجاوز الجزء الفارغ. و\`capitalize()\` تكبّر الأول وتصغّر الباقي.
\`\`\`
:::
`;export{e as default};