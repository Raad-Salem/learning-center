var e=`---
title: الوصولية
summary: صفحة يستخدمها الجميع، بلوحة المفاتيح وبقارئ الشاشة وبألوان واضحة.
minutes: 15
---
الوصولية (accessibility أو a11y) ليست إضافة في النهاية. معظمها يأتي مجانًا إذا استخدمت العنصر الصحيح.

## جرّبها بنفسك في دقيقة

1. اترك الفأرة، وتنقّل بزر Tab. هل تصل لكل شيء؟ هل ترى أين أنت؟
2. اضغط Enter أو Space على كل زر. هل يعمل؟
3. كبّر الصفحة إلى 200%. هل يختفي شيء؟

## لماذا div ليس زرًا

\`\`\`html live
<div onclick="document.querySelector('#r').textContent = 'div'">زر مزيف</div>
<button onclick="document.querySelector('#r').textContent = 'button'">زر حقيقي</button>
<p>آخر ضغطة: <span id="r">لا شيء</span></p>
\`\`\`

جرّب Tab هنا. الزر المزيف غير موجود بالنسبة للوحة المفاتيح ولا لقارئ الشاشة.

## اسم لكل عنصر

كل زر ورابط وحقل يحتاج اسمًا مقروءًا. الزر الذي فيه أيقونة فقط يأخذ اسمه من \`aria-label\`:

\`\`\`html
<button type="button" aria-label="أغلق النافذة">
  <svg aria-hidden="true">…</svg>
</button>
\`\`\`

\`aria-hidden="true"\` يخفي الأيقونة عن القارئ حتى لا ينطق شيئًا بلا معنى.

## ARIA عند الحاجة فقط

القاعدة الأولى في ARIA: إذا وُجد عنصر HTML يؤدي الغرض، فاستخدمه. \`role="button"\` على \`<div>\` لا يضيف لوحة المفاتيح، بل يَعِد بشيء غير موجود.

استخدامات مفيدة:

- \`aria-expanded="true"\` على زر يفتح قائمة.
- \`aria-current="page"\` على رابط الصفحة الحالية.
- \`aria-describedby="hint"\` يربط الحقل بنص المساعدة أو الخطأ.
- \`role="status"\` على رسالة تظهر لاحقًا، مثل "تم الحفظ"، فينطقها القارئ.

## رابط التخطي

أول عنصر في الصفحة، حتى لا يمر مستخدم لوحة المفاتيح على القائمة كل مرة:

\`\`\`html
<a href="#main" class="skip">انتقل إلى المحتوى</a>
\`\`\`

:::quiz
حقل بريد تحته رسالة خطأ حمراء. كيف تربط الرسالة بالحقل لقارئ الشاشة؟
- [ ] لون أحمر أوضح
- [x] \`aria-describedby\` على الحقل بقيمة \`id\` الرسالة
- [ ] \`alt\` على الحقل
- [ ] \`title\` على الرسالة
> اللون وحده لا يصل لمن لا يراه. \`aria-describedby\` يجعل القارئ ينطق الرسالة عند الوقوف على الحقل.
:::

:::exercise html أصلح شريط الأدوات
فيه أربع مشاكل:

1. زر البحث فيه أيقونة فقط وبلا اسم.
2. "حفظ" عنصر \`<div>\` لا يصله أحد بلوحة المفاتيح.
3. الحقل بلا اسم حقيقي، فقط \`placeholder\`.
4. رسالة الخطأ غير مرتبطة بالحقل.
\`\`\`html starter
<button type="button"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor"/></svg></button>
<div class="btn">حفظ</div>
<input type="email" placeholder="البريد">
<p id="error">اكتب بريدًا صحيحًا</p>
\`\`\`
\`\`\`html solution
<button type="button" aria-label="بحث"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor"/></svg></button>
<button type="button" class="btn">حفظ</button>
<label for="email">البريد</label>
<input id="email" type="email" aria-describedby="error">
<p id="error">اكتب بريدًا صحيحًا</p>
\`\`\`
\`\`\`js check
test('زر البحث له اسم', () => { const b = $('svg').closest('button'); return !!(b.getAttribute('aria-label')?.trim() || text(b)) })
test('"حفظ" زر حقيقي', () => $$('button').some(b => text(b) === 'حفظ'))
test('الحقل له \`<label>\` أو \`aria-label\`', () => $('input').labels.length > 0 || !!$('input').getAttribute('aria-label'))
test('الخطأ مرتبط بالحقل', () => $('input').getAttribute('aria-describedby')?.split(' ').includes('error') ?? false)
\`\`\`
:::
`;export{e as default};