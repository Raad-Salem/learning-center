var e=`---
title: XML في العمل الحقيقي
summary: خريطة موقع، وملف Android، ومخطط XSD، وثغرة XXE.
minutes: 15
---
## خريطة الموقع

تخبر محركات البحث بصفحاتك:

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-01-15</lastmod>
  </url>
</urlset>
\`\`\`

## AndroidManifest

كل تطبيق Android، ومنه React Native، فيه هذا الملف:

\`\`\`xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.CAMERA" />
  <application android:label="@string/app_name" />
</manifest>
\`\`\`

مع Expo تكتب الأذونات في \`app.json\` وهو يولّد هذا الملف.

## المخطط XSD

مستند well-formed قد يكون ناقص البيانات. ملف XSD يصف المطلوب: العناصر، وترتيبها، وأنواعها:

\`\`\`xml
<xs:element name="price">
  <xs:simpleType>
    <xs:restriction base="xs:decimal">
      <xs:minInclusive value="0" />
    </xs:restriction>
  </xs:simpleType>
</xs:element>
\`\`\`

المستند الذي يطابق مخططه اسمه **valid**.

:::warning ثغرة XXE
XML تسمح بتعريف كيان يقرأ ملفًا من الخادم. إذا استقبل خادمك XML من الناس بمكتبة قديمة الإعدادات، فقد يسرّب ملفاته. أوقف DTD والكيانات الخارجية في إعدادات القارئ.
:::

:::quiz
مستند صحيح القواعد لكن ينقصه العنصر \`<price>\` المطلوب في المخطط. ما وصفه؟
- [x] well-formed لكنه ليس valid
- [ ] valid لكنه ليس well-formed
- [ ] ليس أيًا منهما
> الأول عن قواعد الكتابة، والثاني عن مطابقة المخطط.
:::

:::exercise xml خريطة موقعك
اكتب \`sitemap\` فيها ثلاث صفحات:

- \`https://example.com/\`
- \`https://example.com/products\`
- رابط بحث فيه \`&\`: ‏\`https://example.com/search?type=router&page=2\`

استخدم النطاق الصحيح، وأضف \`lastmod\` بصيغة \`YYYY-MM-DD\` لكل صفحة.
\`\`\`xml starter
<?xml version="1.0" encoding="UTF-8"?>
<urlset>
</urlset>
\`\`\`
\`\`\`xml solution
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://example.com/</loc><lastmod>2026-01-15</lastmod></url>
  <url><loc>https://example.com/products</loc><lastmod>2026-01-10</lastmod></url>
  <url><loc>https://example.com/search?type=router&amp;page=2</loc><lastmod>2026-01-02</lastmod></url>
</urlset>
\`\`\`
\`\`\`js check
test('النطاق الصحيح', () => equal(doc.documentElement.namespaceURI, 'http://www.sitemaps.org/schemas/sitemap/0.9'))
test('الروابط الثلاثة', () => equal($$('url > loc').map(l => l.textContent.trim()).sort(), ['https://example.com/', 'https://example.com/products', 'https://example.com/search?type=router&page=2']))
test('تاريخ لكل صفحة', () => $$('url').length > 0 && $$('url').every(u => /^\\d{4}-\\d{2}-\\d{2}$/.test(u.querySelector('lastmod')?.textContent.trim() ?? '')))
\`\`\`
:::
`;export{e as default};