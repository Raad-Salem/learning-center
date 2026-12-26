var e=`---
title: تصميم مستند جيد
summary: عنصر أم خاصية؟ وكيف تتجنب تعارض الأسماء.
minutes: 12
---
## عنصر أم خاصية؟

- **خاصية**: معلومة قصيرة عن العنصر، مثل رقم أو عملة أو لغة.
- **عنصر**: محتوى قد يطول، أو يتكرر، أو يحتوي غيره.

\`\`\`xml
<!-- لا يمكن تكرار الخاصية، فماذا لو كان للزبون هاتفان؟ -->
<customer phone="0790000001" />

<!-- يتوسع بسهولة -->
<customer id="7">
  <phone type="mobile">0790000001</phone>
  <phone type="work">0600000002</phone>
</customer>
\`\`\`

## CDATA

نص فيه رموز كثيرة، مثل HTML داخل خلاصة RSS:

\`\`\`xml
<description><![CDATA[<b>خصم</b> 20% & توصيل مجاني]]></description>
\`\`\`

كل ما بداخله نص عادي.

## نطاقات الأسماء

\`<title>\` قد تعني عنوان كتاب أو عنوان صفحة. الـ namespace يفرّق بينهما ببادئة مرتبطة بعنوان فريد:

\`\`\`xml
<feed xmlns:g="http://base.google.com/ns/1.0">
  <title>منتجاتنا</title>
  <item>
    <title>راوتر</title>
    <g:price>89.00 JOD</g:price>
  </item>
</feed>
\`\`\`

العنوان مجرد معرّف فريد، ولا يفتحه أحد. و\`xmlns="..."\` بلا بادئة يطبَّق على العنصر وكل ما داخله.

## XML أم JSON؟

JSON أخف وأسهل في الويب، وهو الاختيار الافتراضي لـ API جديد. XML أقوى في المستندات المختلطة بنص، والتحقق بمخطط، والأنظمة التي تطلبه أصلًا.

:::quiz
زبون له عدة عناوين. كيف تمثلها؟
- [ ] \`<customer address1="..." address2="...">\`
- [x] \`<address>\` متكرر داخل \`<customer>\`
- [ ] \`<customer address="عمّان، إربد">\`
> الخاصية لا تتكرر، وتجميع القيم في نص يجبر القارئ على تفكيكها.
:::

:::exercise xml قائمة كتب
اكتب مستندًا جذره \`library\` وفيه كتابان على الأقل. كل \`book\`:

- له خاصية \`isbn\`.
- فيه \`title\` له خاصية \`lang\`.
- فيه \`author\` واحد أو أكثر، وكتاب واحد على الأقل له مؤلفان.
- فيه \`price\` رقم، وله خاصية \`currency\`.
\`\`\`xml starter
<?xml version="1.0" encoding="UTF-8"?>
<library>
</library>
\`\`\`
\`\`\`xml solution
<?xml version="1.0" encoding="UTF-8"?>
<library>
  <book isbn="9780000000011">
    <title lang="ar">أساسيات الشبكات</title>
    <author>سامر خليل</author>
    <price currency="JOD">12.5</price>
  </book>
  <book isbn="9780000000028">
    <title lang="en">Learning React</title>
    <author>Nour Ali</author>
    <author>Laila Omar</author>
    <price currency="USD">30</price>
  </book>
</library>
\`\`\`
\`\`\`js check
test('كتابان على الأقل داخل \`library\`', () => xpath('count(/library/book)') >= 2)
test('كل كتاب له \`isbn\`', () => xpath('count(/library/book) > 0 and not(/library/book[not(@isbn) or @isbn=""])'))
test('كل عنوان له لغة', () => xpath('count(/library/book) > 0 and not(/library/book[not(title/@lang)])'))
test('كل كتاب له مؤلف', () => xpath('count(/library/book) > 0 and not(/library/book[not(author)])'))
test('كتاب بمؤلفين', () => xpath('count(/library/book[count(author) >= 2]) > 0'))
test('السعر رقم وله عملة', () => xpath('count(/library/book) > 0 and not(/library/book[not(price/@currency) or number(price) != number(price) or not(price)])'))
\`\`\`
:::
`;export{e as default};