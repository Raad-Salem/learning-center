---
title: أول برنامج Java
summary: الصنف وmain والمترجم، وكيف تشغّل الكود على جهازك.
minutes: 13
---
Java لغة صارمة بأنواع ثابتة، منتشرة في البنوك والأنظمة الكبيرة وتطبيقات Android. الكود يُترجم إلى bytecode، ثم تشغّله **JVM** على أي نظام.

```java
public class Main {
    public static void main(String[] args) {
        String name = "Laila";
        int age = 28;
        System.out.println("Hello " + name);
        System.out.println(age + 1);
    }
}
```

- كل كود داخل صنف `class`.
- `main` نقطة البداية، وتوقيعها ثابت.
- كل أمر ينتهي بـ `;`، والكتل بين `{ }`.
- نوع المتغير يُكتب قبله ولا يتغير: `int age = 28;`.

:::note كيف تتمرن في هذا المسار؟
لا يوجد مشغّل Java داخل المتصفح هنا. ستتوقع المخرجات، وتكمل الكود، وترتبه. وكل الأمثلة فُحصت على Java 21. وللتجربة ثبّت JDK، واحفظ الكود في `Main.java`، ثم شغّل `java Main.java`.
:::

## الأنواع الأساسية

| النوع | مثال |
|---|---|
| `int` و`long` | `42` و`42L` |
| `double` | `3.14` |
| `boolean` | `true` |
| `char` | `'A'` بين علامتين مفردتين |
| `String` | `"text"` بين علامتين مزدوجتين |

الأنواع التي تبدأ بحرف صغير قيم بسيطة (primitives). و`String` كائن له دوال. وداخل الدالة تكفي `var total = 5;` إذا كان النوع واضحًا.

:::predict
```java
int a = 7;
int b = 2;
System.out.println(a / b);
System.out.println(a / 2.0);
System.out.println("Sum: " + a + b);
```
```text answer
3
3.5
Sum: 72
```
> قسمة عددين صحيحين تحذف الكسر. وبعد نص، تصبح `+` لصقًا: `"Sum: 7"` ثم `"Sum: 72"`.
:::

:::order
رتّب البرنامج ليطبع Hello.
```java
public class Main {
    public static void main(String[] args) {
        String word = "Hello";
        System.out.println(word);
    }
}
```
:::

:::fill
أكمل تعريف سعر كسري، وعدد صحيح، وقيمة منطقية.
```java
[[double]] price = 45.5;
[[int]] count = 3;
[[boolean]] available = true;
```
:::
