var e=`---
title: التنقل بين الشاشات
summary: Expo Router: كل ملف شاشة، والرابط هو المسار.
minutes: 13
---
مع Expo Router، مجلد \`app\` هو خريطة التطبيق:

\`\`\`text
app/
  _layout.tsx          الإطار المشترك
  index.tsx            /
  settings.tsx         /settings
  product/[id].tsx     /product/42
  (tabs)/
    _layout.tsx        شريط التبويبات
    home.tsx
    cart.tsx
\`\`\`

الأقواس \`(tabs)\` تجمع ملفات بلا أن تظهر في الرابط، و\`[id]\` جزء متغير.

\`\`\`tsx
// app/_layout.tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'المتجر' }} />
      <Stack.Screen name="product/[id]" options={{ title: 'المنتج' }} />
    </Stack>
  );
}
\`\`\`

\`\`\`tsx
// app/product/[id].tsx
import { router, useLocalSearchParams } from 'expo-router';

export default function Product() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Pressable onPress={() => router.back()}><Text>رجوع من {id}</Text></Pressable>;
}
\`\`\`

الانتقال: \`<Link href="/product/42">\` أو \`router.push('/product/42')\`. و\`router.replace\` ينتقل بلا إمكانية الرجوع، ويناسب ما بعد تسجيل الدخول.

:::note مرّر الرقم لا الكائن
مرّر \`id\` واقرأ بيانات المنتج في الشاشة الجديدة. هكذا يعمل نفس الرابط من إشعار أو من واتساب.
:::

:::quiz
بعد تسجيل الدخول، لا يجب أن يعيد زر الرجوع المستخدم لشاشة الدخول. ماذا تستخدم؟
- [ ] \`router.push('/home')\`
- [x] \`router.replace('/home')\`
- [ ] \`router.back()\`
> \`replace\` تستبدل الشاشة الحالية في السجل بدل أن تضيف فوقها.
:::

:::fill
أكمل ملف شاشة مقال رابطها \`/article/7\`. اسم الملف \`app/article/[id].tsx\`.
\`\`\`tsx
export default function Article() {
  const { [[id]] } = [[useLocalSearchParams]]();
  return <Text>المقال {id}</Text>;
}
\`\`\`
> الاسم داخل الأقواس المربعة في اسم الملف هو نفسه اسم القيمة.
:::

## التنقل من الداخل

كل مكتبة تنقل مبنية على فكرة بسيطة: مكدس شاشات. ابنها مرة لتفهمها:

:::exercise native مكدس شاشات
\`stack\` مصفوفة أسماء، والشاشة الظاهرة هي الأخيرة.

1. \`testID="title"\` يعرض اسم الشاشة الحالية.
2. \`testID="open"\` يضيف \`المنتج\` فوق المكدس.
3. \`testID="back"\` يزيل الأخيرة، ولا يظهر في الشاشة الأولى.
\`\`\`native starter
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export default function App() {
  const [stack, setStack] = useState(['المتجر']);
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <Text testID="title"></Text>
    </View>
  );
}
\`\`\`
\`\`\`native solution
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export default function App() {
  const [stack, setStack] = useState(['المتجر']);
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <Text testID="title">{stack.at(-1)}</Text>
      <Pressable testID="open" onPress={() => setStack([...stack, 'المنتج'])}><Text>افتح المنتج</Text></Pressable>
      {stack.length > 1 && (
        <Pressable testID="back" onPress={() => setStack(stack.slice(0, -1))}><Text>رجوع</Text></Pressable>
      )}
    </View>
  );
}
\`\`\`
\`\`\`js check
const id = (n) => \`[data-testid="\${n}"]\`
test('الشاشة الأولى بلا رجوع', () => equal(text(id('title')), 'المتجر') === true && !$(id('back')))
test('فتح المنتج', async () => { await click(id('open')); return equal(text(id('title')), 'المنتج') === true && !!$(id('back')) })
test('الرجوع', async () => { await click(id('back')); return equal(text(id('title')), 'المتجر') === true && !$(id('back')) })
\`\`\`
:::
`;export{e as default};