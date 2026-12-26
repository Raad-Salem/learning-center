var e=`---
title: الأخطاء
summary: ما يجبرك المترجم على معالجته، وما يكشف خطأ في كودك.
minutes: 12
---
\`\`\`java
try {
    int age = Integer.parseInt(text);
    System.out.println(age);
} catch (NumberFormatException e) {
    System.out.println("Not a number: " + e.getMessage());
} finally {
    System.out.println("Done");
}
\`\`\`

## نوعان

- **Checked** مثل \`IOException\`: ظروف خارجية متوقعة. المترجم يجبرك: إما \`catch\`، أو \`throws\` في توقيع الدالة.
- **Unchecked** مثل \`NullPointerException\` و\`IllegalArgumentException\`: غالبًا خطأ في الكود. أصلح السبب بدل التقاطها.

\`\`\`java
static String readConfig(Path path) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(path)) {
        return reader.readLine();
    } // يُغلق الملف وحده
}
\`\`\`

\`try (...)\` اسمها try-with-resources، وهي مثل \`with\` في Python.

## القيمة الغائبة

أشهر خطأ في Java هو \`NullPointerException\`. \`Optional\` تقول بصراحة إن النتيجة قد لا توجد:

\`\`\`java
Optional<User> user = findUser(7);
String name = user.map(User::name).orElse("Guest");
\`\`\`

:::predict
\`\`\`java
try {
    System.out.println("A");
    int x = Integer.parseInt("abc");
    System.out.println("B");
} catch (NumberFormatException e) {
    System.out.println("C");
} finally {
    System.out.println("D");
}
\`\`\`
\`\`\`text answer
A
C
D
\`\`\`
> بعد الخطأ ينتقل التنفيذ إلى \`catch\` ولا يعود. و\`finally\` تعمل دائمًا.
:::

:::quiz
دالتك تقرأ ملفًا، والمترجم يقول \`unhandled exception: IOException\`. وأنت لا تعرف ماذا تفعل عند الفشل. ما الأفضل؟
- [ ] \`catch\` فارغة
- [x] \`throws IOException\` ليقرر من استدعاك
- [ ] حذف قراءة الملف
> التقاط الخطأ بلا تصرف يخفيه. مرّره لمن يستطيع أن يقرر.
:::

:::fill
أكمل فحص المدخلات.
\`\`\`java
static void setAge(int age) {
    if (age < 0) {
        [[throw]] [[new]] IllegalArgumentException("Invalid age");
    }
}
\`\`\`
> \`throw\` ترمي خطأ الآن، و\`throws\` في التوقيع تعلن أن الدالة قد ترمي.
:::
`;export{e as default};