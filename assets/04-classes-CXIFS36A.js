var e=`---
title: الأصناف والكائنات
summary: بيانات خاصة، ودوال تحميها، وrecord للبيانات الثابتة.
minutes: 15
---
\`\`\`java
public class Account {
    private final String owner;   // لا يتغير بعد الإنشاء
    private double balance;

    public Account(String owner) {
        this.owner = owner;
    }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        balance += amount;
    }

    public double getBalance() {
        return balance;
    }
}

Account account = new Account("Laila");
account.deposit(50);
\`\`\`

- \`private\`: داخل الصنف فقط. \`public\`: للجميع. و\`protected\`: للصنف وأبنائه وحزمته.
- الحقول خاصة، والتعديل عبر دوال تتحقق. هذا هو **التغليف (encapsulation)**.
- \`static\` تتبع الصنف نفسه، ومشتركة بين كل الكائنات.

## record

لبيانات ثابتة، سطر واحد بدل خمسين:

\`\`\`java
record Product(String name, double price) {
    boolean isCheap() { return price < 10; }
}

var cable = new Product("Cable", 7);
cable.name();     // قراءة بلا get
\`\`\`

تحصل على constructor و\`equals\` و\`hashCode\` و\`toString\`.

:::predict
\`\`\`java
class Counter {
    static int total = 0;
    int mine = 0;
    void hit() { total++; mine++; }
}
Counter a = new Counter();
Counter b = new Counter();
a.hit();
a.hit();
b.hit();
System.out.println(a.mine + " " + b.mine + " " + Counter.total);
\`\`\`
\`\`\`text answer
2 1 3
\`\`\`
> \`mine\` لكل كائن، و\`total\` واحدة للجميع.
:::

:::predict
\`\`\`java
record Point(int x, int y) {}
System.out.println(new Point(1, 2).equals(new Point(1, 2)));
System.out.println(new Point(1, 2));
\`\`\`
\`\`\`text answer
true
Point[x=1, y=2]
\`\`\`
> الـ record يقارن بالمحتوى، وله طباعة جاهزة.
:::

:::fill
أكمل صنفًا يحمي حقله ويسمح بقراءته.
\`\`\`java
class User {
    [[private]] final String email;

    [[User]](String email) {
        [[this]].email = email;
    }

    String getEmail() { return email; }
}
\`\`\`
> الـ constructor له اسم الصنف نفسه وبلا نوع ناتج.
:::
`;export{e as default};