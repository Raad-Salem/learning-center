var e=`---
title: ما هو XML؟
summary: يشبه HTML في الشكل، لكنه لوصف البيانات وقواعده صارمة.
minutes: 12
---
HTML له وسوم معروفة تصف صفحة. **XML** تخترع أنت وسومه لتصف بيانات يتبادلها برنامجان.

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<order id="101">
  <customer>ليلى</customer>
  <items>
    <item sku="AX3000" quantity="1">راوتر</item>
    <item sku="CAB5" quantity="4">كابل</item>
  </items>
</order>
\`\`\`

ستقابله في ملفات Android (\`AndroidManifest.xml\`)، وخرائط المواقع \`sitemap.xml\`، وخلاصات RSS، وصور SVG، وملفات Word وExcel من الداخل، وأنظمة البنوك والفوترة.

## قواعد لا يتسامح معها

1. عنصر جذر واحد يحتوي كل شيء.
2. كل وسم يُغلق: \`<item></item>\` أو \`<item/>\`.
3. الأسماء حساسة لحالة الحروف: \`<Item>\` غير \`<item>\`.
4. التداخل صحيح، والخصائص بين علامتي اقتباس.
5. \`<\` و\`&\` في النص تُكتب \`&lt;\` و\`&amp;\`.

المتصفح يصلح HTML المكسور. أما قارئ XML فيرفض الملف كله عند أول خطأ. المستند الذي يحقق القواعد اسمه **well-formed**.

:::quiz
أي سطر سليم؟
- [ ] \`<note><to>علي</note></to>\`
- [ ] \`<note color=red>أهلًا</note>\`
- [x] \`<note color="red"/>\`
- [ ] \`<Note>أهلًا</note>\`
> الأول تداخله متقاطع، والثاني بلا اقتباس، والأخير حالة الحروف مختلفة.
:::

:::exercise xml أصلح الملف
في هذا الملف خمسة أخطاء. أصلحها، واترك البيانات كما هي. السطر الأحمر يدلك على مكان كل خطأ.
\`\`\`xml starter
<?xml version="1.0" encoding="UTF-8"?>
<products>
  <product id=1>
    <name>راوتر & كابل</name>
    <price>89</Price>
  </product>
  <product id="2">
    <name>سويتش</name>
    <price>45
  </product>
</products>
<note>انتهى</note>
\`\`\`
\`\`\`xml solution
<?xml version="1.0" encoding="UTF-8"?>
<products>
  <product id="1">
    <name>راوتر &amp; كابل</name>
    <price>89</price>
  </product>
  <product id="2">
    <name>سويتش</name>
    <price>45</price>
  </product>
  <note>انتهى</note>
</products>
\`\`\`
\`\`\`js check
test('منتجان', () => equal(xpath('count(/products/product)'), 2))
test('الرقم في الخاصية \`id\`', () => equal(xpath('/products/product/@id'), ['1', '2']))
test('الاسم فيه علامة &', () => equal(xpath('string(/products/product[1]/name)'), 'راوتر & كابل'))
test('السعران', () => equal(xpath('/products/product/price'), ['89', '45']))
test('الملاحظة موجودة داخل الجذر', () => equal(xpath('string(/products/note)'), 'انتهى'))
\`\`\`
\`\`\`hint
السطر الأخير خارج الجذر \`<products>\`، والمستند له جذر واحد.
\`\`\`
:::
`;export{e as default};