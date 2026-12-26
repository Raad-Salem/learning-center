var e=`---
title: المكوّنات وJSX
summary: الواجهة دوال تعيد ما يشبه HTML، وتركّب بعضها داخل بعض.
minutes: 14
---
مكوّن React دالة اسمها يبدأ **بحرف كبير** وتعيد JSX:

\`\`\`react live
function Welcome() {
  const name = 'ليلى';
  return (
    <div>
      <h1>أهلًا {name}</h1>
      <p>عندك {2 + 3} رسائل</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Welcome />
      <Welcome />
    </>
  );
}
\`\`\`

ما بين \`{ }\` أي **تعبير** JavaScript: متغير، حساب، استدعاء دالة. أما \`if\` و\`for\` فأوامر لا تعابير، فلا تُكتب داخلها.

## فروق عن HTML

| HTML | JSX |
|---|---|
| \`class\` | \`className\` |
| \`for\` | \`htmlFor\` |
| \`onclick="save()"\` | \`onClick={save}\` |
| \`style="color: red"\` | \`style={{ color: 'red' }}\` |
| \`<br>\` و\`<img>\` | \`<br />\` و\`<img />\` |

والمكوّن يعيد عنصرًا واحدًا. لجمع عدة عناصر بلا \`<div>\` زائد استخدم \`<>...</>\`.

:::note مكان التشغيل
هنا يكفي أن تكتب \`export default\` قبل المكوّن الرئيسي فيظهر. في مشروع حقيقي تنشئه بـ \`npm create vite@latest\`، والملف \`main.tsx\` يرسم \`App\` داخل \`<div id="root">\`.
:::

:::quiz
كتبت \`<welcome />\` ولم يظهر مكوّنك. لماذا؟
- [x] الاسم بحرف صغير، فاعتبره React وسم HTML
- [ ] نسيت الأقواس \`welcome()\`
- [ ] يجب أن يكون داخل \`<div>\`
> الحرف الأول الكبير هو ما يميّز مكوّناتك عن وسوم HTML.
:::

:::exercise react بطاقة شخصية
1. اكتب المكوّن \`Badge\` يعيد \`<span className="badge">\` فيه نص "متصل".
2. اكتب \`App\` يعيد \`<article>\` فيه \`<h2>\` باسمك من متغير، وتحته \`<Badge />\`.
3. أضف \`<p>\` فيه عمرك محسوبًا من سنة ميلادك داخل \`{ }\`.
\`\`\`react starter
export default function App() {
  return <article></article>;
}
\`\`\`
\`\`\`react solution
function Badge() {
  return <span className="badge">متصل</span>;
}

export default function App() {
  const name = 'رائد';
  const birthYear = 2000;
  return (
    <article>
      <h2>{name}</h2>
      <Badge />
      <p>{new Date().getFullYear() - birthYear} سنة</p>
    </article>
  );
}
\`\`\`
\`\`\`js check
test('الاسم في \`<h2>\`', () => text('article h2').length > 0)
test('الاسم من متغير', () => /<h2>\\s*\\{/.test(source))
test('المكوّن \`Badge\`', () => equal(text('article .badge'), 'متصل') === true && /<Badge\\s*\\/>/.test(source))
test('العمر رقم محسوب', () => /\\d+/.test(text('article p')) && /getFullYear|\\{[^}]*-[^}]*\\}/.test(source))
\`\`\`
:::
`;export{e as default};