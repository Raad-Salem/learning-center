var e=`---
title: Lambda وStreams
summary: معالجة القوائم بأسلوب يشبه map وfilter في JavaScript.
minutes: 13
---
\`\`\`java
record Product(String name, double price, int stock) {}

List<String> names = products.stream()
    .filter(p -> p.stock() > 0)
    .sorted(Comparator.comparing(Product::price))
    .map(Product::name)
    .toList();

double value = products.stream()
    .mapToDouble(p -> p.price() * p.stock())
    .sum();

Map<Boolean, List<Product>> groups = products.stream()
    .collect(Collectors.partitioningBy(p -> p.price() > 20));
\`\`\`

- \`p -> p.stock() > 0\` دالة lambda.
- \`Product::name\` اختصار لـ \`p -> p.name()\`.
- لا يعمل شيء حتى العملية الأخيرة مثل \`toList\` أو \`sum\`.
- الـ stream يُستخدم مرة واحدة، ولا يغيّر القائمة الأصلية.

:::predict
\`\`\`java
List<Integer> numbers = List.of(5, 2, 8, 1);
List<Integer> result = numbers.stream()
    .filter(n -> n > 1)
    .map(n -> n * 10)
    .sorted()
    .toList();
System.out.println(result);
\`\`\`
\`\`\`text answer
[20, 50, 80]
\`\`\`
> نصفّي 1، ثم نضرب، ثم نرتب.
:::

:::order
رتّب السلسلة: أسماء الموظفين الذين راتبهم فوق 1000، مرتبة أبجديًا وبحروف كبيرة.
\`\`\`text
employees.stream()
    .filter(e -> e.salary() > 1000)
    .map(Employee::name)
    .map(String::toUpperCase)
    .sorted()
    .toList();
\`\`\`
> التصفية تحتاج الموظف كاملًا، فتأتي قبل تحويله إلى اسم. وتكبير الحروف يحتاج الاسم.
:::

:::fill
أكمل حساب متوسط الدرجات.
\`\`\`java
double average = grades.[[stream]]()
    .[[mapToInt]](g [[->]] g)
    .average()
    .orElse(0);
\`\`\`
> المتوسط قد لا يوجد إذا كانت القائمة فارغة، لذلك \`orElse\`.
:::
`;export{e as default};