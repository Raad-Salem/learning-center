var e=`---
title: الوراثة والواجهات
summary: كود يتعامل مع "أي وسيلة دفع" بلا أن يعرف أيها.
minutes: 15
---
\`\`\`java
interface Payment {
    void pay(double amount);
}

class Cash implements Payment {
    @Override
    public void pay(double amount) {
        System.out.println("Cash " + amount);
    }
}

class Card implements Payment {
    @Override
    public void pay(double amount) {
        System.out.println("Card " + amount);
    }
}

static void checkout(Payment payment, double total) {
    payment.pay(total);   // أي نوع ينفذ العقد
}
\`\`\`

- **interface**: عقد يقول ما المطلوب، لا كيف.
- \`checkout\` لا تتغير عندما تضيف وسيلة جديدة. هذا **تعدد الأشكال (polymorphism)**.

## الوراثة

\`\`\`java
abstract class Device {
    protected final String name;
    Device(String name) { this.name = name; }
    abstract int ports();
    String describe() { return name + " has " + ports() + " ports"; }
}

class Router extends Device {
    Router(String name) { super(name); }
    @Override int ports() { return 4; }
}
\`\`\`

- الصنف يرث من أب **واحد**، وينفذ واجهات كثيرة.
- \`abstract\` لا يُنشأ منه كائن مباشرة.
- \`@Override\` تجعل المترجم يتأكد أنك تعيد تعريف دالة موجودة. اكتبها دائمًا.

استخدم الوراثة لعلاقة "هو نوع من". وإذا كانت العلاقة "عنده"، فضع الكائن حقلًا بالداخل: السيارة **عندها** محرك.

:::predict
\`\`\`java
class Animal {
    String sound() { return "..."; }
}
class Cat extends Animal {
    @Override String sound() { return "Meow"; }
}
Animal pet = new Cat();
System.out.println(pet.sound());
\`\`\`
\`\`\`text answer
Meow
\`\`\`
> نوع المتغير \`Animal\`، لكن الدالة التي تعمل هي دالة الكائن الفعلي.
:::

:::quiz
عندك إشعارات بالبريد وSMS وواتساب، وستزيد لاحقًا. ما التصميم الأنسب؟
- [ ] دالة واحدة فيها \`if\` لكل نوع
- [x] واجهة \`Notifier\` وصنف لكل وسيلة
- [ ] صنف \`Email\` يرث منه \`Sms\`
> النوع الجديد صنف جديد، بلا تعديل الكود القديم. وSMS ليست نوعًا من البريد.
:::

:::fill
أكمل صنفًا ينفذ واجهة.
\`\`\`java
interface Shape { double area(); }

class Square [[implements]] Shape {
    final double side;
    Square(double side) { this.side = side; }

    [[@Override]]
    [[public]] double area() { return side * side; }
}
\`\`\`
> دوال الواجهة عامة، فيجب أن تكون \`public\` في الصنف المنفذ.
:::
`;export{e as default};