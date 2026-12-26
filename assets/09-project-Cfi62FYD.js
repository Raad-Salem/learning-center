var e=`---
title: مشروع: محلل مبيعات
summary: من نص CSV إلى تقرير، ثم إلى أدوات Python في العمل.
minutes: 30
---
:::exercise python تقرير المبيعات
النص \`csv_text\` فيه مبيعات. اكتب \`report(text)\` تعيد قاموسًا فيه:

- \`revenue\`: مجموع \`price * quantity\`.
- \`best\`: اسم المنتج صاحب أعلى إيراد.
- \`by_city\`: الإيراد لكل مدينة.
- \`skipped\`: عدد الأسطر التالفة. السطر التالف سعره أو كميته ليس رقمًا.

استخدم \`csv.DictReader\`، فهي تعطيك كل سطر كقاموس مفاتيحه من أول سطر.
\`\`\`python starter
import csv
import io

csv_text = """product,city,price,quantity
راوتر,عمّان,89,2
كابل,إربد,7,10
راوتر,إربد,89,1
سويتش,عمّان,خطأ,3
كابل,عمّان,7,5
"""

def report(text):
    for row in csv.DictReader(io.StringIO(text)):
        print(row)

report(csv_text)
\`\`\`
\`\`\`python solution
import csv
import io

csv_text = """product,city,price,quantity
راوتر,عمّان,89,2
كابل,إربد,7,10
راوتر,إربد,89,1
سويتش,عمّان,خطأ,3
كابل,عمّان,7,5
"""

def report(text):
    by_product, by_city, skipped = {}, {}, 0
    for row in csv.DictReader(io.StringIO(text)):
        try:
            amount = float(row["price"]) * int(row["quantity"])
        except ValueError:
            skipped += 1
            continue
        by_product[row["product"]] = by_product.get(row["product"], 0) + amount
        by_city[row["city"]] = by_city.get(row["city"], 0) + amount
    return {
        "revenue": sum(by_product.values()),
        "best": max(by_product, key=by_product.get, default=None),
        "by_city": by_city,
        "skipped": skipped,
    }

print(report(csv_text))
\`\`\`
\`\`\`python check
test("الإيراد الكلي", lambda: equal(report(csv_text)["revenue"], 372))
test("أفضل منتج", lambda: equal(report(csv_text)["best"], "راوتر"))
test("حسب المدينة", lambda: equal(report(csv_text)["by_city"], {"عمّان": 213, "إربد": 159}))
test("الأسطر التالفة", lambda: equal(report(csv_text)["skipped"], 1))
test("يعمل مع بيانات أخرى", lambda: equal(report("product,city,price,quantity\\nA,X,2,3\\nB,Y,x,1\\nB,Y,1,1\\n"), {"revenue": 7, "best": "A", "by_city": {"X": 6, "Y": 1}, "skipped": 1}))
\`\`\`
\`\`\`hint
حوّل السعر بـ \`float\` والكمية بـ \`int\` داخل \`try\`، وعند \`ValueError\` زد \`skipped\` ثم \`continue\`.
\`\`\`
:::

## الخطوة التالية على جهازك

\`\`\`text
python -m venv .venv            بيئة مستقلة لكل مشروع
.venv\\Scripts\\activate          تفعيلها على Windows
pip install requests            تثبيت مكتبة
pip freeze > requirements.txt   حفظ النسخ
\`\`\`

| المجال | المكتبة |
|---|---|
| طلبات HTTP | \`requests\` أو \`httpx\` |
| باك إند وAPI | \`FastAPI\` أو \`Django\` |
| تحليل بيانات | \`pandas\` |
| اختبارات | \`pytest\` |

شكل API بـ FastAPI:

\`\`\`python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Order(BaseModel):
    product: str
    quantity: int

@app.post("/orders")
def create(order: Order):
    return {"ok": True, "total": order.quantity * 7}
\`\`\`

\`Order\` هنا تفحص البيانات القادمة، مثل \`zod\` في TypeScript.
`;export{e as default};