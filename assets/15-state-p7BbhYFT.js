var e=`---
title: الحالة ثم الرسم
summary: النمط الذي بُنيت عليه React، تكتبه بيدك مرة لتفهمه للأبد.
minutes: 18
---
عندما تكبر الصفحة، يصبح تعديل كل عنصر يدويًا فوضى. الحل:

1. البيانات في مكان واحد، اسمها **الحالة (state)**.
2. دالة \`render\` ترسم الصفحة كلها من الحالة.
3. كل حدث يغيّر الحالة، ثم يستدعي \`render\`.

لا تقرأ أبدًا من الصفحة لتعرف الحالة. الصفحة نتيجة، والحالة هي الحقيقة.

\`\`\`html live
<form><input name="text" aria-label="مهمة جديدة"><button>أضف</button></form>
<ul></ul>
<p></p>
<script>
  let tasks = [{ text: 'راجع المصفوفات', done: true }];

  function render() {
    const list = document.querySelector('ul');
    list.replaceChildren(...tasks.map((task, i) => {
      const item = document.createElement('li');
      item.textContent = task.text;
      item.dataset.index = i;
      item.style.textDecoration = task.done ? 'line-through' : '';
      return item;
    }));
    document.querySelector('p').textContent = \`بقي \${tasks.filter((t) => !t.done).length}\`;
  }

  document.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = new FormData(event.target).get('text').trim();
    if (!text) return;
    tasks = [...tasks, { text, done: false }];
    event.target.reset();
    render();
  });

  document.querySelector('ul').addEventListener('click', (event) => {
    const index = Number(event.target.dataset.index);
    tasks = tasks.map((t, i) => (i === index ? { ...t, done: !t.done } : t));
    render();
  });

  render();
<\/script>
\`\`\`

أضف مهمة، ثم اضغط عليها. لاحظ أن \`render\` لا تعرف ماذا تغيّر، وهذا سر بساطتها.

:::order
رتّب ما يحدث عند ضغط زر "أضف".
\`\`\`text
المستخدم يرسل النموذج
الدالة تقرأ النص وتمنع إعادة التحميل
الحالة تتغير إلى مصفوفة جديدة
render ترسم القائمة من الحالة
المستخدم يرى المهمة الجديدة
\`\`\`
> الاتجاه دائمًا واحد: حدث، ثم حالة، ثم رسم.
:::

:::exercise html قائمة منتجات مع بحث
أكمل الكود حتى:

1. تظهر كل المنتجات في البداية.
2. عند الكتابة في الحقل تظهر المنتجات التي يحتوي اسمها على النص.
3. إذا لم يوجد شيء، يظهر في \`#empty\` النص \`لا نتائج\`، وإلا يكون فارغًا.
\`\`\`html starter
<input id="search" aria-label="بحث">
<ul id="results"></ul>
<p id="empty"></p>

<script>
  const products = ['راوتر منزلي', 'راوتر مكتبي', 'كابل شبكة', 'سويتش'];
  let query = '';

  function render() {

  }

<\/script>
\`\`\`
\`\`\`html solution
<input id="search" aria-label="بحث">
<ul id="results"></ul>
<p id="empty"></p>

<script>
  const products = ['راوتر منزلي', 'راوتر مكتبي', 'كابل شبكة', 'سويتش'];
  let query = '';

  function render() {
    const found = products.filter((name) => name.includes(query));
    document.querySelector('#results').replaceChildren(
      ...found.map((name) => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }),
    );
    document.querySelector('#empty').textContent = found.length ? '' : 'لا نتائج';
  }

  document.querySelector('#search').addEventListener('input', (event) => {
    query = event.target.value.trim();
    render();
  });
  render();
<\/script>
\`\`\`
\`\`\`js check
const shown = () => $$('#results li').map(l => text(l))
test('كل المنتجات في البداية', () => equal(shown().length, 4))
test('البحث عن "راوتر"', async () => { await type('#search', 'راوتر'); return equal(shown(), ['راوتر منزلي', 'راوتر مكتبي']) })
test('رسالة عند عدم وجود نتائج', async () => { await type('#search', 'طابعة'); return shown().length === 0 && equal(text('#empty'), 'لا نتائج') })
test('مسح البحث يعيد الكل ويخفي الرسالة', async () => { await type('#search', ''); return shown().length === 4 && text('#empty') === '' })
\`\`\`
\`\`\`hint
القائمة الظاهرة لا تحتاج متغيرًا خاصًا. احسبها داخل \`render\` من \`products\` و\`query\`.
\`\`\`
:::

:::project
هذا هو React. \`useState\` تحفظ الحالة، و\`setTasks\` تغيّرها **وتستدعي الرسم عنك**، والمكوّن هو دالة \`render\`. الباقي تفاصيل.
:::
`;export{e as default};