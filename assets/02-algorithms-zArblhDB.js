var e=`---
title: خوارزميات التوزيع
summary: كيف يختار الموزّع، وأي خوارزمية تناسب أي حالة.
minutes: 14
---
| الخوارزمية | تختار | تناسب |
|---|---|---|
| Round Robin | التالي بالدور | خوادم متشابهة وطلبات متشابهة |
| Weighted | حسب وزن كل خادم | خوادم مختلفة القوة، أو تجربة نسخة جديدة على 5% |
| Least Connections | الأقل انشغالًا الآن | طلبات مدتها متفاوتة: رفع ملفات، WebSocket |
| IP Hash | حسب عنوان الزائر | عندما يجب أن يعود لنفس الخادم |

ارجع إلى المحاكي، وجرّب "إرسال مستمر" مع كل خوارزمية. الخادم 3 أضعف، فراقب ماذا يحدث له مع Round Robin ومع Least Connections:

:::sim loadbalancer
:::

:::warning IP Hash ليست عادلة دائمًا
موظفو شركة كاملة قد يخرجون بعنوان IP واحد، فيذهبون كلهم لخادم واحد. وعند إضافة خادم يتغير توزيع كثير من الزوار. التجزئة المتسقة (consistent hashing) تقلل ذلك.
:::

## الطبقة 4 أم 7؟

- **الطبقة 4**: ترى العنوان والمنفذ فقط. سريعة، وتعمل مع أي بروتوكول.
- **الطبقة 7**: تفهم HTTP، فتوجّه حسب المسار: \`/api\` لخوادم و\`/images\` لأخرى.

:::quiz
خدمة رفع فيديو: بعض الطلبات ثانية، وبعضها عشر دقائق. ما الأنسب؟
- [ ] Round Robin
- [x] Least Connections
- [ ] IP Hash
> الدور يتجاهل أن خادمًا ما زال مشغولًا بعشرة ملفات كبيرة.
:::

:::exercise js الأقل انشغالًا
كل خادم \`{ name, active, healthy }\`. اكتب:

1. \`leastConnections(servers)\`: تعيد الخادم **السليم** صاحب أقل \`active\`. عند التساوي، الأول في القائمة. وإذا لم يوجد سليم، تعيد \`null\`.
2. \`byWeight(servers, n)\`: كل خادم له \`weight\`. وزّع \`n\` طلبًا بالدور حسب الأوزان، وأعد أسماء الخوادم بالترتيب. وزن 2 يعني طلبين متتاليين.

مثال: أوزان \`A:2, B:1\` و\`n = 4\` تعطي \`['A', 'A', 'B', 'A']\`.
\`\`\`js starter
function leastConnections(servers) {

}

function byWeight(servers, n) {

}
\`\`\`
\`\`\`js solution
function leastConnections(servers) {
  let best = null;
  for (const server of servers) {
    if (server.healthy && (!best || server.active < best.active)) best = server;
  }
  return best;
}

function byWeight(servers, n) {
  const slots = servers.flatMap((s) => Array(s.weight).fill(s.name));
  return Array.from({ length: n }, (_, i) => slots[i % slots.length]);
}
\`\`\`
\`\`\`js check
const s = (name, active, healthy = true) => ({ name, active, healthy })
test('الأقل انشغالًا', () => equal(leastConnections([s('A', 5), s('B', 2), s('C', 9)])?.name, 'B'))
test('يتجاهل المتعطل', () => equal(leastConnections([s('A', 5), s('B', 0, false)])?.name, 'A'))
test('الأول عند التساوي', () => equal(leastConnections([s('A', 1), s('B', 1)])?.name, 'A'))
test('لا خادم سليم', () => equal(leastConnections([s('A', 1, false)]), null))
test('التوزيع بالأوزان', () => equal(byWeight([{ name: 'A', weight: 2 }, { name: 'B', weight: 1 }], 4), ['A', 'A', 'B', 'A']))
\`\`\`
:::
`;export{e as default};