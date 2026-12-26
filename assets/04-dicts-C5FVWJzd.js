var e=`---
title: القواميس والمجموعات
summary: بيانات بالاسم، وقيم بلا تكرار، وعدّ سريع.
minutes: 13
---
\`\`\`python live
user = {"name": "نور", "city": "إربد"}

print(user["name"])
print(user.get("phone", "لا يوجد"))   # بلا خطأ إذا لم توجد
user["age"] = 30
del user["city"]

for key, value in user.items():
    print(key, "=", value)

print("name" in user, len(user))
\`\`\`

\`user["phone"]\` على مفتاح غير موجود ترمي \`KeyError\`. و\`get\` تعيد \`None\` أو البديل.

## المجموعة set

\`\`\`python live
online = {"ليلى", "سامر", "نور"}
admins = {"نور", "هبة"}

print(online & admins)   # في الاثنتين
print(online | admins)   # في أي منهما
print(online - admins)   # في الأولى فقط
print(len(set([1, 1, 2, 3, 3])))   # بلا تكرار
\`\`\`

ترتيب عناصر المجموعة غير مضمون.

## قائمة قواميس

الشكل المعتاد لبيانات API أو قاعدة بيانات:

\`\`\`python live
orders = [
    {"id": 1, "city": "عمّان", "total": 40},
    {"id": 2, "city": "إربد", "total": 25},
    {"id": 3, "city": "عمّان", "total": 10},
]
by_city = {}
for order in orders:
    city = order["city"]
    by_city[city] = by_city.get(city, 0) + order["total"]
print(by_city)
\`\`\`

:::quiz
تريد معرفة هل رقم موجود ضمن مليون رقم، وتكرر السؤال كثيرًا. ماذا تختار؟
- [ ] \`list\`
- [x] \`set\`
- [ ] \`tuple\`
> البحث في المجموعة مباشر تقريبًا، وفي القائمة يمر على العناصر واحدًا واحدًا.
:::

:::exercise python عدّ الكلمات
اكتب \`count_words(text)\` تعيد قاموسًا: كل كلمة بحروف صغيرة وعدد مرات ظهورها.

\`count_words("Go go STOP")\` تعيد \`{"go": 2, "stop": 1}\`.
\`\`\`python starter
def count_words(text):
    pass
\`\`\`
\`\`\`python solution
def count_words(text):
    result = {}
    for word in text.lower().split():
        result[word] = result.get(word, 0) + 1
    return result
\`\`\`
\`\`\`python check
test("المثال", lambda: equal(count_words("Go go STOP"), {"go": 2, "stop": 1}))
test("مسافات كثيرة", lambda: equal(count_words("  a   b a "), {"a": 2, "b": 1}))
test("نص فارغ", lambda: equal(count_words(""), {}))
\`\`\`
:::
`;export{e as default};