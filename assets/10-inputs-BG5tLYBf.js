var e=`---
title: أنواع الحقول
summary: الحقل المناسب لكل نوع من البيانات، ولماذا يفرق ذلك على الهاتف.
minutes: 15
---
اختيار \`type\` الصحيح يعطي الزائر لوحة مفاتيح مناسبة على الهاتف، ويعطيك تحققًا مجانيًا.

\`\`\`html live
<p><label>هاتف <input type="tel" name="phone" autocomplete="tel"></label></p>
<p><label>العدد <input type="number" name="qty" min="1" max="10" value="1"></label></p>
<p><label>موعد التركيب <input type="date" name="day"></label></p>
<p><label>اللون <input type="color" name="color" value="#1d63c9"></label></p>
<p><label>الصوت <input type="range" name="volume" min="0" max="100"></label></p>
<p><label>صورة الهوية <input type="file" name="id" accept="image/*"></label></p>
<p><label>المدينة
  <select name="city">
    <option value="">اختر مدينة</option>
    <option value="amman">عمّان</option>
    <option value="irbid">إربد</option>
  </select>
</label></p>
\`\`\`

وضع الحقل داخل \`<label>\` يربطهما بدون \`for\` و\`id\`.

:::note الأرقام التي ليست أرقامًا
رقم الهاتف والهوية وبطاقة البنك ليست كميات. لا تستخدم لها \`type="number"\` لأنه يحذف الصفر الأول ويقبل \`e\`. استخدم \`type="text"\` مع \`inputmode="numeric"\`، أو \`type="tel"\` للهاتف.
:::

## اختيار واحد أو أكثر

- **radio**: اختيار واحد من مجموعة. الأزرار ذات نفس \`name\` هي مجموعة واحدة.
- **checkbox**: نعم أو لا، أو أكثر من اختيار.

كلاهما يحتاج \`value\`، وإلا سيُرسل \`on\` دون معنى. واجمعهما في \`<fieldset>\` عنوانه \`<legend>\`:

\`\`\`html live
<fieldset>
  <legend>طريقة الدفع</legend>
  <label><input type="radio" name="pay" value="cash" checked> نقدًا</label>
  <label><input type="radio" name="pay" value="card"> بطاقة</label>
</fieldset>
<label><input type="checkbox" name="news" value="yes"> أرسلوا لي العروض</label>
\`\`\`

## اقتراحات

\`<datalist>\` يقترح قيمًا مع حرية الكتابة، بينما \`<select>\` يجبر على الاختيار:

\`\`\`html live
<label>المتصفح <input name="browser" list="browsers"></label>
<datalist id="browsers">
  <option value="Chrome"></option>
  <option value="Firefox"></option>
  <option value="Safari"></option>
</datalist>
\`\`\`

:::quiz
زرّا radio، "ذكر" و"أنثى"، ويمكن تحديدهما معًا. ما الخطأ؟
- [ ] ينقصهما \`checked\`
- [ ] ينقصهما \`id\`
- [x] لكل واحد \`name\` مختلف
- [ ] ليسا داخل \`<form>\`
> نفس \`name\` هو ما يجعلهما مجموعة واحدة لا تقبل إلا اختيارًا واحدًا.
:::

:::exercise html طلب بيتزا
أكمل النموذج:

1. مجموعة radio داخل \`<fieldset>\` باسم \`size\` وقيمها \`small\` و\`medium\` و\`large\`، وعنوانها في \`<legend>\`.
2. اجعل \`medium\` محددًا مسبقًا.
3. ثلاثة checkbox باسم \`extra\` بقيم مختلفة.
4. حقل عدد باسم \`count\` من 1 إلى 5.
\`\`\`html starter
<form>
  <button>اطلب</button>
</form>
\`\`\`
\`\`\`html solution
<form>
  <fieldset>
    <legend>الحجم</legend>
    <label><input type="radio" name="size" value="small"> صغير</label>
    <label><input type="radio" name="size" value="medium" checked> وسط</label>
    <label><input type="radio" name="size" value="large"> كبير</label>
  </fieldset>
  <fieldset>
    <legend>إضافات</legend>
    <label><input type="checkbox" name="extra" value="cheese"> جبنة</label>
    <label><input type="checkbox" name="extra" value="olives"> زيتون</label>
    <label><input type="checkbox" name="extra" value="mushroom"> فطر</label>
  </fieldset>
  <label>العدد <input type="number" name="count" min="1" max="5" value="1"></label>
  <button>اطلب</button>
</form>
\`\`\`
\`\`\`js check
test('ثلاثة أحجام بالقيم المطلوبة', () => equal($$('input[type=radio][name=size]').map(i => i.value).sort(), ['large', 'medium', 'small']))
test('الأحجام داخل \`<fieldset>\` له \`<legend>\`', () => { const f = $('input[name=size]')?.closest('fieldset'); return !!f && text(f.querySelector('legend')).length > 0 })
test('الوسط محدد مسبقًا', () => $('input[name=size]:checked')?.value === 'medium')
test('ثلاث إضافات بقيم مختلفة', () => { const v = $$('input[type=checkbox][name=extra]').map(i => i.value); return v.length === 3 && new Set(v).size === 3 && !v.includes('on') })
test('العدد من 1 إلى 5', () => { const c = $('input[name=count]'); return c?.type === 'number' && c.min === '1' && c.max === '5' })
test('كل حقل له \`<label>\`', () => $$('input').length > 0 && $$('input').every(i => i.labels.length > 0))
\`\`\`
:::
`;export{e as default};