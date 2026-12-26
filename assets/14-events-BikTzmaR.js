var e=`---
title: الأحداث
summary: تشغيل الكود عند الضغط والكتابة والإرسال.
minutes: 15
---
\`\`\`html live
<button>ضغطات: <span>0</span></button>
<input placeholder="اكتب هنا" aria-label="نص"> <output></output>
<script>
  let count = 0;
  const button = document.querySelector('button');

  button.addEventListener('click', () => {
    count++;
    button.querySelector('span').textContent = count;
  });

  document.querySelector('input').addEventListener('input', (event) => {
    document.querySelector('output').textContent = event.target.value.length + ' حرف';
  });
<\/script>
\`\`\`

\`addEventListener\` تأخذ اسم الحدث ودالة. المتصفح يستدعي الدالة ويمرر لها كائن \`event\`:

- \`event.target\`: العنصر الذي بدأ منه الحدث.
- \`event.preventDefault()\`: يمنع السلوك الافتراضي، مثل إعادة تحميل الصفحة عند إرسال نموذج.
- \`event.key\`: الزر المضغوط في أحداث لوحة المفاتيح.

أحداث مشهورة: \`click\` و\`input\` و\`change\` و\`submit\` و\`keydown\` و\`scroll\`.

:::warning مرّر الدالة ولا تشغّلها
\`addEventListener('click', save())\` تشغّل \`save\` فورًا وتمرر ناتجها. الصحيح \`addEventListener('click', save)\` بلا أقواس.
:::

## التفويض

الحدث يصعد من العنصر إلى آبائه. لذلك مستمع واحد على القائمة يكفي لكل عناصرها، حتى التي تُضاف لاحقًا:

\`\`\`html live
<ul>
  <li>قهوة <button>احذف</button></li>
  <li>شاي <button>احذف</button></li>
</ul>
<script>
  document.querySelector('ul').addEventListener('click', (event) => {
    if (event.target.matches('button')) event.target.closest('li').remove();
  });
<\/script>
\`\`\`

:::quiz
نموذج عند إرساله تُعاد تحميل الصفحة ويضيع كل شيء. ماذا تضيف؟
- [ ] \`event.stopPropagation()\`
- [x] \`event.preventDefault()\`
- [ ] \`return true\`
- [ ] \`event.target.reset()\`
> إعادة التحميل هي السلوك الافتراضي للنموذج، و\`preventDefault\` توقفه.
:::

:::exercise html عدّاد السلة
1. زر \`+\` يزيد العدد، وزر \`-\` ينقصه.
2. لا ينزل العدد تحت 0.
3. عندما يكون العدد 0، يصبح زر \`-\` معطّلًا (\`disabled\`)، من البداية أيضًا.
\`\`\`html starter
<button id="minus">-</button>
<strong id="value">0</strong>
<button id="plus">+</button>

<script>
  let value = 0;

<\/script>
\`\`\`
\`\`\`html solution
<button id="minus">-</button>
<strong id="value">0</strong>
<button id="plus">+</button>

<script>
  let value = 0;
  const minus = document.querySelector('#minus');
  const plus = document.querySelector('#plus');
  const output = document.querySelector('#value');

  function render() {
    output.textContent = value;
    minus.disabled = value === 0;
  }

  plus.addEventListener('click', () => {
    value++;
    render();
  });
  minus.addEventListener('click', () => {
    if (value > 0) value--;
    render();
  });
  render();
<\/script>
\`\`\`
\`\`\`js check
test('زر الناقص معطّل في البداية', () => $('#minus').disabled)
test('الزيادة', async () => { await click('#plus'); await click('#plus'); return equal(text('#value'), '2') })
test('زر الناقص يعمل بعد الزيادة', () => $('#minus').disabled === false)
test('النقصان', async () => { await click('#minus'); return equal(text('#value'), '1') })
test('يتعطّل عند الصفر ولا ينزل تحته', async () => { await click('#minus'); await click('#minus'); return $('#minus').disabled && equal(text('#value'), '0') })
\`\`\`
\`\`\`hint
اكتب دالة \`render()\` تحدّث الصفحة من \`value\`، واستدعها بعد كل تغيير ومرة في البداية.
\`\`\`
:::
`;export{e as default};