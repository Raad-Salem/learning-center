var e=`---
title: القراءة بـ XPath وJavaScript
summary: الوصول إلى أي جزء من المستند بمسار يشبه مسارات الملفات.
minutes: 13
---
**XPath** مسار داخل شجرة XML:

| المسار | يختار |
|---|---|
| \`/library/book\` | الكتب داخل الجذر |
| \`//title\` | كل العناوين بأي عمق |
| \`/library/book[1]\` | الأول، والعد من **1** |
| \`//book[@isbn="123"]\` | بشرط على خاصية |
| \`//book[price > 20]/title\` | عناوين الكتب الأغلى من 20 |
| \`//title/@lang\` | الخاصية نفسها |
| \`count(//book)\` | العدد |

## في JavaScript

\`\`\`js
const text = await (await fetch('/feed.xml')).text();
const doc = new DOMParser().parseFromString(text, 'application/xml');

if (doc.querySelector('parsererror')) throw new Error('ملف XML غير سليم');

const titles = [...doc.querySelectorAll('book > title')].map((t) => t.textContent);
\`\`\`

نفس دوال DOM التي تعرفها. جرّبها:

\`\`\`html live
<ul></ul>
<script>
  const text = \`<library>
    <book><title>أساسيات الشبكات</title><price>12</price></book>
    <book><title>تعلّم React</title><price>30</price></book>
  </library>\`;
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  for (const book of doc.querySelectorAll('book')) {
    const item = document.createElement('li');
    item.textContent = book.querySelector('title').textContent + ': ' + book.querySelector('price').textContent;
    document.querySelector('ul').append(item);
  }
<\/script>
\`\`\`

:::fill
أكمل مسار XPath لأسماء المنتجات التي مخزونها صفر.
\`\`\`text
//product[ [[@]]stock = 0 ][[/]]name
\`\`\`
> \`@\` للخصائص، و\`/\` للنزول إلى الابن.
:::

:::exercise html اعرض خلاصة RSS
النص \`rss\` جاهز. لكل \`<item>\` أضف \`<li>\` فيه رابط \`<a>\`: نصه من \`<title>\`، ووجهته من \`<link>\`.
\`\`\`html starter
<ul id="news"></ul>
<script>
  const rss = \`<rss version="2.0"><channel>
    <title>أخبار التقنية</title>
    <item><title>إصدار جديد من React</title><link>https://example.com/react</link></item>
    <item><title>Wi-Fi 7 يصل السوق</title><link>https://example.com/wifi7</link></item>
  </channel></rss>\`;

<\/script>
\`\`\`
\`\`\`html solution
<ul id="news"></ul>
<script>
  const rss = \`<rss version="2.0"><channel>
    <title>أخبار التقنية</title>
    <item><title>إصدار جديد من React</title><link>https://example.com/react</link></item>
    <item><title>Wi-Fi 7 يصل السوق</title><link>https://example.com/wifi7</link></item>
  </channel></rss>\`;
  const doc = new DOMParser().parseFromString(rss, 'application/xml');
  for (const item of doc.querySelectorAll('item')) {
    const link = document.createElement('a');
    link.textContent = item.querySelector('title').textContent;
    link.href = item.querySelector('link').textContent;
    const row = document.createElement('li');
    row.append(link);
    document.querySelector('#news').append(row);
  }
<\/script>
\`\`\`
\`\`\`js check
test('خبران فقط، بلا عنوان القناة', () => equal($$('#news li').map(l => text(l)), ['إصدار جديد من React', 'Wi-Fi 7 يصل السوق']))
test('الروابط', () => equal($$('#news a').map(a => a.getAttribute('href')), ['https://example.com/react', 'https://example.com/wifi7']))
\`\`\`
:::
`;export{e as default};