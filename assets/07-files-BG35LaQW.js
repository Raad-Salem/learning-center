var e=`---
title: الملفات والأخطاء وJSON
summary: قراءة وكتابة، والتعامل مع الفشل، وبيانات بصيغة يفهمها الجميع.
minutes: 14
---
\`\`\`python live
import json
from pathlib import Path

path = Path("settings.json")
path.write_text(json.dumps({"theme": "dark", "volume": 40}), encoding="utf-8")

settings = json.loads(path.read_text(encoding="utf-8"))
print(settings["theme"])

with open("log.txt", "w", encoding="utf-8") as file:
    file.write("السطر الأول\\n")
    file.write("السطر الثاني\\n")

with open("log.txt", encoding="utf-8") as file:
    for line in file:
        print(line.strip())
\`\`\`

- \`with\` تغلق الملف وحدها، حتى لو حدث خطأ.
- اكتب \`encoding="utf-8"\` دائمًا مع العربية. على Windows قد يكون الافتراضي مختلفًا.
- الملفات هنا في ذاكرة المتصفح، لا على جهازك.

## الأخطاء

\`\`\`python live
def read_age(text):
    try:
        age = int(text)
    except ValueError:
        return "ليس رقمًا"
    if age < 0:
        raise ValueError("العمر لا يكون سالبًا")
    return age

print(read_age("28"), read_age("abc"))
try:
    read_age("-5")
except ValueError as error:
    print("خطأ:", error)
\`\`\`

حدد نوع الخطأ. \`except:\` وحدها تخفي أخطاء لم تتوقعها.

:::quiz
لماذا نستخدم \`with open(...)\` بدل \`open(...)\` وحدها؟
- [ ] أسرع
- [x] تضمن إغلاق الملف حتى عند حدوث خطأ
- [ ] تنشئ الملف إذا لم يوجد
> ملف لم يُغلق قد لا تُحفظ آخر كتاباته، وقد يبقى مقفلًا على Windows.
:::

:::exercise python قارئ السجل
الملف \`server.log\` موجود، وكل سطر فيه مثل \`2026-01-05 ERROR اتصال مرفوض\`. اكتب \`count_levels(filename)\` تعيد قاموسًا بعدد كل مستوى، مثل \`{"INFO": 3, "ERROR": 2}\`:

- تجاوز الأسطر الفارغة.
- إذا لم يوجد الملف، أعد \`{}\`.
\`\`\`python setup
with open("server.log", "w", encoding="utf-8") as f:
    f.write("2026-01-05 INFO بدأ الخادم\\n2026-01-05 ERROR اتصال مرفوض\\n\\n2026-01-06 INFO طلب جديد\\n2026-01-06 WARNING بطء\\n2026-01-06 ERROR انتهت المهلة\\n2026-01-07 INFO توقف\\n")
\`\`\`
\`\`\`python starter
def count_levels(filename):
    return {}

print(count_levels("server.log"))
\`\`\`
\`\`\`python solution
def count_levels(filename):
    counts = {}
    try:
        with open(filename, encoding="utf-8") as file:
            for line in file:
                parts = line.split()
                if parts:
                    counts[parts[1]] = counts.get(parts[1], 0) + 1
    except FileNotFoundError:
        return {}
    return counts

print(count_levels("server.log"))
\`\`\`
\`\`\`python check
test("عدد كل مستوى", lambda: equal(count_levels("server.log"), {"INFO": 3, "ERROR": 2, "WARNING": 1}))
test("ملف غير موجود", lambda: equal(count_levels("missing.log"), {}))
\`\`\`
:::
`;export{e as default};