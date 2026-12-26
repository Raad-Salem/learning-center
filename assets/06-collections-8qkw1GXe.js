var e=`---
title: المجموعات والأنواع العامة
summary: List وMap وSet، واختيار المناسب.
minutes: 14
---
\`\`\`java
List<String> cart = new ArrayList<>();
cart.add("Router");
cart.add("Cable");
cart.get(0);
cart.remove("Cable");
cart.size();

Map<String, Integer> stock = new HashMap<>();
stock.put("Router", 14);
stock.getOrDefault("Camera", 0);
for (Map.Entry<String, Integer> e : stock.entrySet()) {
    System.out.println(e.getKey() + "=" + e.getValue());
}

Set<String> cities = new HashSet<>(List.of("Amman", "Irbid"));
cities.contains("Amman");
\`\`\`

| تحتاج | استخدم |
|---|---|
| قائمة مرتبة تكبر | \`ArrayList\` |
| بحث بمفتاح | \`HashMap\` |
| بلا تكرار | \`HashSet\` |
| مفاتيح مرتبة | \`TreeMap\` |
| ترتيب الإضافة محفوظ | \`LinkedHashMap\` |

- \`<String>\` نوع عام: يمنع إضافة رقم إلى قائمة نصوص.
- المجموعات لا تقبل primitives، فتكتب \`Integer\` بدل \`int\`، والتحويل تلقائي.
- \`List.of(...)\` قائمة لا تُعدّل. محاولة التعديل ترمي \`UnsupportedOperationException\`.
- ترتيب \`HashMap\` و\`HashSet\` غير مضمون.

:::predict
\`\`\`java
Map<String, Integer> votes = new TreeMap<>();
for (String v : List.of("b", "a", "b")) {
    votes.put(v, votes.getOrDefault(v, 0) + 1);
}
System.out.println(votes);
\`\`\`
\`\`\`text answer
{a=1, b=2}
\`\`\`
> \`TreeMap\` ترتب المفاتيح أبجديًا.
:::

:::predict
\`\`\`java
Set<Integer> numbers = new HashSet<>();
numbers.add(5);
numbers.add(5);
System.out.println(numbers.size());
System.out.println(numbers.add(5));
\`\`\`
\`\`\`text answer
1
false
\`\`\`
> \`add\` تعيد \`false\` إذا كانت القيمة موجودة.
:::

:::fill
أكمل قائمة أسعار ومجموعها.
\`\`\`java
List<[[Integer]]> prices = new [[ArrayList]]<>(List.of(10, 20));
prices.[[add]](30);
int total = 0;
for (int p : prices) total += p;
\`\`\`
> \`int\` لا يصلح بين \`< >\`، ونحتاج \`ArrayList\` لأن \`List.of\` وحدها لا تُعدّل.
:::
`;export{e as default};