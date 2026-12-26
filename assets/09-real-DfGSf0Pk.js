var e=`---
title: Java في المشاريع
summary: Maven وSpring Boot وAPI حقيقي، ومقارنة بما تعرفه.
minutes: 13
---
## إدارة المشروع

**Maven** و**Gradle** يقابلان npm: ينزلان المكتبات ويبنيان المشروع. ملف Maven هو \`pom.xml\`، بصيغة XML:

\`\`\`xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-web</artifactId>
</dependency>
\`\`\`

\`\`\`text
src/main/java/        الكود
src/main/resources/   الإعدادات
src/test/java/        الاختبارات
pom.xml
\`\`\`

الأوامر: \`mvn test\` للاختبارات، و\`mvn package\` لبناء ملف \`jar\` يعمل بـ \`java -jar app.jar\`.

## Spring Boot

أشهر إطار للباك إند بـ Java:

\`\`\`java
record OrderRequest(String product, @Min(1) int quantity) {}

@RestController
@RequestMapping("/api/orders")
class OrderController {
    private final OrderService service;

    OrderController(OrderService service) {   // Spring يمرر الخدمة وحده
        this.service = service;
    }

    @GetMapping("/{id}")
    Order find(@PathVariable long id) {
        return service.find(id);
    }

    @PostMapping
    Order create(@Valid @RequestBody OrderRequest request) {
        return service.create(request);
    }
}
\`\`\`

- \`@RestController\` يحوّل ما تعيده الدوال إلى JSON.
- **حقن الاعتماد (dependency injection)**: الصنف يطلب ما يحتاجه في الـ constructor، والإطار يوفره. وفي الاختبار تمرر بديلًا وهميًا.
- الطبقات: Controller للطلبات، ثم Service للمنطق، ثم Repository للبيانات.

ابدأ من start.spring.io، واختر Spring Web، ونزّل المشروع.

## مقارنة سريعة

| | JavaScript | Python | Java |
|---|---|---|---|
| الأنواع | وقت التشغيل، أو TypeScript | وقت التشغيل | عند الترجمة |
| الحزم | npm | pip | Maven أو Gradle |
| باك إند | Express وNestJS | FastAPI وDjango | Spring Boot |

:::quiz
لماذا نمرر \`OrderService\` في الـ constructor بدل \`new OrderService()\` بالداخل؟
- [ ] أسرع
- [x] يمكن استبدالها ببديل في الاختبار، والصنف لا يعرف كيف تُنشأ
- [ ] المترجم يجبرنا
> الصنف يعتمد على ما يحتاجه، لا على طريقة إنشائه.
:::

:::order
رتّب طريق طلب إنشاء طلبية في Spring Boot.
\`\`\`text
المتصفح يرسل POST إلى /api/orders وفيه JSON
Spring يحوّل JSON إلى OrderRequest ويفحصه
OrderController تستقبل الطلب
OrderService تطبق المنطق
OrderRepository تحفظ في قاعدة البيانات
الرد يعود بصيغة JSON
\`\`\`
:::

:::fill
أكمل نقطة وصول تعيد كل المنتجات عند \`GET /products\`.
\`\`\`java
@[[RestController]]
class ProductController {
    @[[GetMapping]]("/products")
    List<Product> all() { return service.all(); }
}
\`\`\`
:::
`;export{e as default};