var e=`---
title: الدوال والمصفوفات
summary: دوال بأنواع معلنة، ومصفوفات بطول ثابت.
minutes: 13
---
\`\`\`java
public class Main {
    static double addTax(double price, double rate) {
        return price * (1 + rate);
    }

    // نفس الاسم بمعاملات مختلفة: overloading
    static double addTax(double price) {
        return addTax(price, 0.16);
    }

    static void greet(String name) {   // void: لا تعيد شيئًا
        System.out.println("Hi " + name);
    }

    public static void main(String[] args) {
        System.out.println(addTax(100, 0.5));
        greet("Noor");
    }
}
\`\`\`

لا توجد قيم افتراضية للمعاملات في Java. الـ overloading هو البديل.

## المصفوفات

\`\`\`java
int[] scores = {90, 75, 60};
int[] empty = new int[5];      // خمسة أصفار

scores[0];
scores.length;                 // بلا أقواس
Arrays.sort(scores);
Arrays.toString(scores);       // للطباعة
\`\`\`

الطول ثابت بعد الإنشاء. والخروج عن الحدود يرمي \`ArrayIndexOutOfBoundsException\`. للقوائم التي تكبر ستستخدم \`ArrayList\`.

:::predict
\`\`\`java
int[] a = {1, 2, 3};
int[] b = a;
b[0] = 99;
System.out.println(a[0]);
System.out.println(a.length);
\`\`\`
\`\`\`text answer
99
3
\`\`\`
> المصفوفة كائن، و\`b = a\` تنسخ المرجع لا المحتوى.
:::

:::order
رتّب دالة تعيد أكبر رقم في مصفوفة.
\`\`\`java
static int max(int[] numbers) {
    int best = numbers[0];
    for (int n : numbers) {
        if (n > best) best = n;
    }
    return best;
}
\`\`\`
> القيمة الأولى بداية آمنة، بعكس الصفر الذي يفشل إذا كانت كل الأرقام سالبة.
:::

:::fill
أكمل دالة تعيد \`true\` إذا كان الرقم زوجيًا.
\`\`\`java
static [[boolean]] isEven(int n) {
    [[return]] n [[%]] 2 == 0;
}
\`\`\`
:::
`;export{e as default};