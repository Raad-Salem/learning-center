var e=`---
title: الموضع والطبقات
summary: إخراج عنصر من مكانه الطبيعي وتثبيته فوق غيره.
minutes: 13
---
| القيمة | سلوكها |
|---|---|
| \`static\` | الافتراضي، في مكانه الطبيعي |
| \`relative\` | في مكانه، ويصبح مرجعًا لأبنائه |
| \`absolute\` | يخرج من التدفق، ويُحسب من أقرب أب موضعه ليس \`static\` |
| \`fixed\` | ثابت بالنسبة للشاشة |
| \`sticky\` | عادي حتى يصل الحافة ثم يلتصق |

\`\`\`html live
<div class="card">
  <span class="badge">جديد</span>
  راوتر AX3000
</div>
<style>
  .card { position: relative; background: #dbe9ff; padding: 40px 20px; width: 220px; }
  .badge {
    position: absolute;
    inset-block-start: 8px;
    inset-inline-end: 8px;
    background: teal; color: white; padding: 2px 10px;
  }
</style>
\`\`\`

احذف \`position: relative\` من البطاقة، وسترى الشارة تهرب إلى زاوية الصفحة.

\`inset: 0\` تعني ملء الأب من كل الجهات.

## z-index

يرتب الطبقات، ويعمل على العناصر ذات الموضع (وعلى أبناء flex وgrid). وبعض الخصائص مثل \`opacity\` أقل من 1 و\`transform\` تنشئ **سياق طبقات** جديدًا، فلا يستطيع ابنها الخروج فوق عناصر خارجها مهما كبر رقمه. إذا لم ينفع \`z-index: 9999\` فهذا هو السبب.

:::quiz
رأس جدول طويل يبقى ظاهرًا عند التمرير. ما الأنسب؟
- [ ] \`position: fixed\`
- [ ] \`position: absolute\`
- [x] \`position: sticky; top: 0\`
> \`sticky\` يبقى داخل الجدول ويحجز مكانه، ولا يغطي ما قبله.
:::

:::exercise html عدد الإشعارات
ضع \`.count\` على زاوية الزر:

1. موضعه مطلق داخل \`.bell\`.
2. أعلى الزر بـ 8 بكسل للخارج (\`-8px\`)، و\`-8px\` من جهة النهاية.
3. يظهر فوق الزر.
\`\`\`html starter
<button class="bell">إشعارات <span class="count">3</span></button>
<style>
  .bell { padding: 12px 20px; margin: 30px; }
  .count { background: #a8261c; color: white; border-radius: 99px; padding: 0 8px; }
</style>
\`\`\`
\`\`\`html solution
<button class="bell">إشعارات <span class="count">3</span></button>
<style>
  .bell { position: relative; padding: 12px 20px; margin: 30px; }
  .count {
    position: absolute;
    inset-block-start: -8px;
    inset-inline-end: -8px;
    background: #a8261c; color: white; border-radius: 99px; padding: 0 8px;
  }
</style>
\`\`\`
\`\`\`js check
test('الزر مرجع للموضع', () => css('.bell', 'position') !== 'static')
test('العدد موضعه مطلق', () => css('.count', 'position') === 'absolute')
test('أعلى من حافة الزر', () => $('.count').getBoundingClientRect().top < $('.bell').getBoundingClientRect().top)
test('خارج حافة النهاية', () => $('.count').getBoundingClientRect().left < $('.bell').getBoundingClientRect().left)
\`\`\`
:::
`;export{e as default};