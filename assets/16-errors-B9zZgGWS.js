var e=`---
title: التعامل مع الأخطاء
summary: توقّع الفشل، والتقاطه في المكان الصحيح، وإعطاء رسالة مفيدة.
minutes: 12
---
\`\`\`js live
function parseUser(json) {
  try {
    const user = JSON.parse(json);
    if (!user.name) throw new Error('الاسم ناقص');
    return user;
  } catch (error) {
    console.log('فشل:', error.message);
    return null;
  } finally {
    console.log('انتهت المحاولة'); // يعمل في كل الحالات
  }
}

console.log(parseUser('{"name":"ليلى"}'));
console.log(parseUser('{"age":5}'));
console.log(parseUser('ليس JSON'));
\`\`\`

- \`throw\` توقف التنفيذ وترمي خطأ.
- \`try/catch\` تلتقطه، فيكمل البرنامج.
- إذا لم يلتقطه أحد، يتوقف ما كان يعمل ويظهر الخطأ في Console.

## متى تلتقط؟

التقط الخطأ حيث تستطيع أن **تفعل شيئًا**: تعرض رسالة، أو تعيد المحاولة، أو تستخدم بديلًا. الأسوأ هو هذا:

\`\`\`js
try {
  save();
} catch (error) {
  // فارغ: المستخدم يظن أن الحفظ نجح
}
\`\`\`

:::quiz
متى تضع \`try/catch\` حول الكود؟
- [ ] حول كل دالة احتياطًا
- [x] حول ما قد يفشل لسبب خارج سيطرتك، وتعرف كيف تتصرف عند فشله
- [ ] فقط حول الكود الذي فيه خطأ إملائي
> بيانات من الشبكة أو من المستخدم قد تفشل طبيعيًا. أما أخطاء كودك فدعها تظهر حتى تصلحها.
:::

:::exercise js قسمة آمنة
1. \`divide(a, b)\`: تعيد الناتج، وإذا كان \`b\` صفرًا ترمي \`Error\` رسالته \`لا يمكن القسمة على صفر\`.
2. \`safeDivide(a, b)\`: تستدعي \`divide\`، وإذا فشلت تعيد \`null\`.
\`\`\`js starter
function divide(a, b) {

}

function safeDivide(a, b) {

}
\`\`\`
\`\`\`js solution
function divide(a, b) {
  if (b === 0) throw new Error('لا يمكن القسمة على صفر');
  return a / b;
}

function safeDivide(a, b) {
  try {
    return divide(a, b);
  } catch {
    return null;
  }
}
\`\`\`
\`\`\`js check
test('قسمة عادية', () => equal(divide(10, 4), 2.5))
test('ترمي خطأ برسالة صحيحة', () => { try { divide(1, 0) } catch (e) { return e instanceof Error && equal(e.message, 'لا يمكن القسمة على صفر') } return 'لم تُرمَ أي رسالة خطأ' })
test('\`safeDivide\` تعيد \`null\` عند الفشل', () => equal(safeDivide(1, 0), null))
test('\`safeDivide\` تعيد الناتج عند النجاح', () => equal(safeDivide(9, 3), 3))
\`\`\`
:::
`;export{e as default};