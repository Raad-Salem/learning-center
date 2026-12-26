var e=`---
title: التحقق من المدخلات
summary: قواعد يطبقها المتصفح قبل الإرسال، ولماذا لا تكفي وحدها.
minutes: 13
---
المتصفح يستطيع منع إرسال نموذج ناقص بدون أي JavaScript:

| الخاصية | القاعدة |
|---|---|
| \`required\` | الحقل مطلوب |
| \`minlength\` و\`maxlength\` | طول النص |
| \`min\` و\`max\` و\`step\` | حدود الأرقام والتواريخ |
| \`type="email"\` و\`type="url"\` | شكل القيمة |
| \`pattern\` | شكل محدد مكتوب بـ regular expression |

\`\`\`html live
<form>
  <p><label>اسم المستخدم
    <input name="user" required minlength="3" maxlength="15">
  </label></p>
  <p><label>رقم أردني
    <input name="phone" type="tel" required pattern="07[789][0-9]{7}" title="عشرة أرقام تبدأ بـ 077 أو 078 أو 079" dir="ltr">
  </label></p>
  <button>سجّل</button>
</form>
<style>
  input:user-invalid { border: 2px solid #a8261c; }
</style>
\`\`\`

اضغط "سجّل" والحقول فارغة، ثم جرّب رقمًا ناقصًا. \`title\` يظهر مع رسالة الخطأ، و\`:user-invalid\` في CSS يلوّن الحقل بعد أن يتعامل معه الزائر، لا قبله.

:::warning التحقق في المتصفح ليس حماية
أي شخص يستطيع حذف \`required\` من أدوات المطوّر، أو إرسال الطلب بدون صفحتك أصلًا. تحقق المتصفح لراحة الزائر، والتحقق في الخادم أو قاعدة البيانات للحماية. تحتاج الاثنين.
:::

:::quiz
حقل عمر مكتوب \`<input type="number" min="18">\` بدون \`required\`. ماذا يحدث إذا تركه الزائر فارغًا؟
- [ ] يظهر خطأ لأن الفارغ أقل من 18
- [x] يُرسل النموذج، لأن الحقل غير مطلوب
- [ ] تُرسل القيمة 18
- [ ] تُرسل القيمة 0
> قواعد مثل \`min\` و\`pattern\` تُطبق على القيمة إن وُجدت. الإلزام مسؤولية \`required\` وحدها.
:::

:::exercise html نموذج تسجيل مضبوط
أضف قواعد التحقق:

1. \`username\`: مطلوب، 3 أحرف على الأقل و20 على الأكثر.
2. \`email\`: مطلوب وشكله بريد.
3. \`password\`: مطلوبة، 8 أحرف على الأقل، ولا تظهر عند الكتابة.
4. \`age\`: غير مطلوب، وإن كُتب فمن 18 إلى 120.
\`\`\`html starter
<form>
  <label>المستخدم <input name="username"></label>
  <label>البريد <input name="email"></label>
  <label>كلمة السر <input name="password"></label>
  <label>العمر <input name="age"></label>
  <button>سجّل</button>
</form>
\`\`\`
\`\`\`html solution
<form>
  <label>المستخدم <input name="username" required minlength="3" maxlength="20"></label>
  <label>البريد <input name="email" type="email" required></label>
  <label>كلمة السر <input name="password" type="password" required minlength="8" autocomplete="new-password"></label>
  <label>العمر <input name="age" type="number" min="18" max="120"></label>
  <button>سجّل</button>
</form>
\`\`\`
\`\`\`js check
const f = (name) => $(\`[name=\${name}]\`)
test('قواعد اسم المستخدم', () => f('username').required && f('username').minLength === 3 && f('username').maxLength === 20)
test('البريد مطلوب ومن نوع \`email\`', () => f('email').required && f('email').type === 'email')
test('كلمة السر مخفية و8 أحرف على الأقل', () => f('password').type === 'password' && f('password').required && f('password').minLength === 8)
test('العمر اختياري من 18 إلى 120', () => f('age').type === 'number' && !f('age').required && f('age').min === '18' && f('age').max === '120')
test('النموذج الفارغ مرفوض', () => $('form').checkValidity() === false)
\`\`\`
:::
`;export{e as default};