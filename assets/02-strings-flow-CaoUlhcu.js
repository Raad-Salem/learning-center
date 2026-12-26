var e=`---
title: النصوص والشروط والحلقات
summary: مقارنة النصوص بشكل صحيح، وswitch الحديثة، وأنواع الحلقات.
minutes: 14
---
:::warning لا تقارن النصوص بـ ==
\`==\` تسأل: هل هما نفس الكائن في الذاكرة؟ أما \`a.equals(b)\` فتسأل: هل المحتوى نفسه؟ وقد تنجح \`==\` بالصدفة أثناء التجربة، ثم تفشل مع نص من المستخدم.
:::

\`\`\`java
String email = "  Laila@Mail.com ";
String clean = email.trim().toLowerCase();

clean.length();             // 14
clean.contains("@");        // true
clean.substring(0, 5);      // "laila"
clean.equals("laila@mail.com");
String.format("%s has %d orders", "Laila", 3);
\`\`\`

## الشروط

\`\`\`java
String status = "paid";

String label = switch (status) {
    case "pending" -> "Waiting";
    case "paid", "shipped" -> "In progress";
    default -> "Unknown";
};
\`\`\`

الـ switch الحديثة تعيد قيمة ولا تحتاج \`break\`.

## الحلقات

\`\`\`java
for (int i = 0; i < 3; i++) { }
for (String city : cities) { }   // لكل عنصر
while (balance < 100) { }
\`\`\`

:::predict
\`\`\`java
String a = new String("hi");
String b = new String("hi");
System.out.println(a == b);
System.out.println(a.equals(b));
\`\`\`
\`\`\`text answer
false
true
\`\`\`
> كائنان مختلفان لهما نفس المحتوى.
:::

:::predict
\`\`\`java
int sum = 0;
for (int i = 1; i <= 5; i++) {
    if (i == 3) continue;
    sum += i;
}
System.out.println(sum);
\`\`\`
\`\`\`text answer
12
\`\`\`
> 1 + 2 + 4 + 5، وتجاوزنا 3.
:::

:::fill
أكمل حلقة تطبع كل اسم، وشرطًا يقارن النص بشكل صحيح.
\`\`\`java
for (String name [[:]] names) {
    if (name.[[equals]]("Sami")) {
        System.out.println("Found");
        [[break]];
    }
}
\`\`\`
> بعد أن نجد الاسم نخرج من الحلقة بـ \`break\`.
:::

:::quiz
ما ناتج \`"5" + 3\` في Java؟
- [ ] \`8\`
- [x] \`"53"\`
- [ ] خطأ من المترجم
> الرقم يتحول إلى نص. للجمع حوّل النص أولًا: \`Integer.parseInt("5") + 3\`.
:::
`;export{e as default};