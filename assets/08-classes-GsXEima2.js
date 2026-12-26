var e=`---
title: الأصناف
summary: كائنات لها بيانات وسلوك، وdataclass التي تختصر الكتابة.
minutes: 13
---
\`\`\`python live
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("المبلغ يجب أن يكون موجبًا")
        self.balance += amount

    def __str__(self):
        return f"{self.owner}: {self.balance}"

account = Account("ليلى", 50)
account.deposit(25)
print(account)
\`\`\`

- \`__init__\` تعمل عند الإنشاء، وبلا \`new\`.
- \`self\` هو الكائن نفسه، وتُكتب أول معامل دائمًا.
- \`__str__\` تحدد كيف يُطبع الكائن.
- الاسم الذي يبدأ بـ \`_\` متفق على أنه داخلي، ولا شيء يمنع الوصول إليه.

## dataclass

عندما يكون الصنف بيانات في الأساس:

\`\`\`python live
from dataclasses import dataclass

@dataclass
class Product:
    name: str
    price: float
    stock: int = 0

    @property
    def available(self) -> bool:
        return self.stock > 0

router = Product("راوتر", 89, 14)
print(router)
print(router == Product("راوتر", 89, 14), router.available)
\`\`\`

كتبت لك \`__init__\` والطباعة والمقارنة.

## الوراثة

\`\`\`python live
class Device:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return f"جهاز {self.name}"

class Router(Device):
    def __init__(self, name, ports):
        super().__init__(name)
        self.ports = ports
    def describe(self):
        return f"{super().describe()} بعدد منافذ {self.ports}"

print(Router("AX3000", 4).describe())
\`\`\`

:::quiz
كتبت \`def deposit(amount):\` داخل الصنف، ثم \`account.deposit(5)\` أعطت خطأ في عدد المعاملات. لماذا؟
- [ ] يجب أن تكون \`static\`
- [x] نسيت \`self\`، وPython تمرر الكائن كأول معامل تلقائيًا
- [ ] الرقم يجب أن يكون نصًا
> الاستدعاء يصبح فعليًا \`Account.deposit(account, 5)\`.
:::

:::exercise python سلة المشتريات
اكتب الصنف \`Cart\`:

- \`add(name, price, quantity=1)\`: تضيف، أو تزيد كمية الموجود.
- \`total()\`: المجموع.
- \`len(cart)\` تعطي عدد المنتجات المختلفة. الدالة الخاصة هي \`__len__\`.
\`\`\`python starter
class Cart:
    pass
\`\`\`
\`\`\`python solution
class Cart:
    def __init__(self):
        self.items = {}

    def add(self, name, price, quantity=1):
        _, old = self.items.get(name, (price, 0))
        self.items[name] = (price, old + quantity)

    def total(self):
        return sum(price * quantity for price, quantity in self.items.values())

    def __len__(self):
        return len(self.items)
\`\`\`
\`\`\`python check
def build(*rows):
    cart = Cart()
    for row in rows:
        cart.add(*row)
    return cart

test("سلة فارغة", lambda: equal((Cart().total(), len(Cart())), (0, 0)))
test("المجموع", lambda: equal(build(("راوتر", 89), ("كابل", 7, 3)).total(), 110))
test("نفس المنتج تزيد كميته", lambda: equal((len(build(("كابل", 7), ("كابل", 7, 2))), build(("كابل", 7), ("كابل", 7, 2)).total()), (1, 21)))
test("سلتان مستقلتان", lambda: equal((build(("a", 1)).total(), build(("b", 5)).total()), (1, 5)))
\`\`\`
:::
`;export{e as default};