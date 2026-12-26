var e=`---
title: تنظيم تطبيق حقيقي
summary: رفع الحالة، وContext، والتنقل بين الصفحات، وترتيب الملفات.
minutes: 14
---
## أين أضع الحالة؟

ضعها في **أقرب أب مشترك** لمن يحتاجها. إذا احتاجها مكوّنان أخوان، ارفعها إلى أبيهما ومررها نزولًا.

## Context

لقيم يحتاجها كثيرون في أماكن بعيدة: اللغة، المستخدم، السلة.

\`\`\`react live
import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext('ar');

function Greeting() {
  const language = useContext(LanguageContext);
  return <h2>{language === 'ar' ? 'أهلًا' : 'Hello'}</h2>;
}

export default function App() {
  const [language, setLanguage] = useState('ar');
  return (
    <LanguageContext value={language}>
      <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>بدّل اللغة</button>
      <Greeting />
    </LanguageContext>
  );
}
\`\`\`

في React 18 وما قبله تكتب \`<LanguageContext.Provider value={...}>\`.

كل من يقرأ الـ context يُعاد رسمه عند تغيّره، فلا تضع فيه كل شيء. وبيانات الخادم مكانها \`TanStack Query\`.

## الصفحات

\`\`\`tsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/products/:id" element={<Product />} />
  <Route path="*" element={<NotFound />} />
</Routes>
\`\`\`

\`useParams()\` تعطيك \`id\`، و\`<Link to="/">\` تنقلك، و\`useNavigate()\` للتنقل من الكود.

## الملفات

\`\`\`text
src/
  pages/         صفحة لكل رابط
  components/    ما يُستخدم في أكثر من صفحة
  lib/           دوال بلا واجهة: api، تنسيق التواريخ
  hooks/         خطافات مشتركة
\`\`\`

ابدأ بسيطًا، وقسّم الملف عندما يصعب فهمه لا قبل ذلك.

:::note افتح كود هذا الموقع
هذا الموقع نفسه مشروع React مع TypeScript وVite. بعد هذا المسار تستطيع قراءة \`src/pages/Track.tsx\` و\`src/lib/progress.ts\` وفهمهما.
:::

:::quiz
حقل بحث في الرأس، وقائمة نتائج في الصفحة، وكلاهما داخل \`App\`. أين نص البحث؟
- [ ] في مكوّن الحقل
- [ ] في مكوّن القائمة
- [x] في \`App\`
> هو أقرب أب مشترك لمن يكتب النص ومن يستخدمه.
:::

:::exercise react سلة مشتركة بـ Context
1. أنشئ \`CartContext\` فيه \`count\` و\`add\`.
2. \`CartProvider\` تحمل الحالة وتغلف \`children\`.
3. \`Header\` تعرض \`السلة: N\`، و\`AddButton\` تزيد العدد. كلاهما يقرأ من الـ context بلا props.
\`\`\`react starter
import { createContext, useContext, useState } from 'react';

function Header() {
  return <header>السلة: 0</header>;
}

function AddButton() {
  return <button>أضف للسلة</button>;
}

export default function App() {
  return (
    <>
      <Header />
      <main><AddButton /></main>
    </>
  );
}
\`\`\`
\`\`\`react solution
import { createContext, useContext, useState } from 'react';

type Cart = { count: number; add: () => void };
const CartContext = createContext<Cart>({ count: 0, add: () => {} });

function CartProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  return (
    <CartContext value={{ count, add: () => setCount((c) => c + 1) }}>
      {children}
    </CartContext>
  );
}

function Header() {
  const { count } = useContext(CartContext);
  return <header>السلة: {count}</header>;
}

function AddButton() {
  const { add } = useContext(CartContext);
  return <button onClick={add}>أضف للسلة</button>;
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main><AddButton /></main>
    </CartProvider>
  );
}
\`\`\`
\`\`\`js check
test('البداية', () => equal(text('header'), 'السلة: 0'))
test('الزر يحدّث الرأس', async () => { await click('main button'); await click('main button'); return equal(text('header'), 'السلة: 2') })
test('بلا props على \`Header\` و\`AddButton\`', () => /<Header\\s*\\/>/.test(source) && /<AddButton\\s*\\/>/.test(source) && /createContext/.test(source))
\`\`\`
:::
`;export{e as default};