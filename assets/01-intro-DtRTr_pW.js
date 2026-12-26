var e=`---
title: من الويب إلى الموبايل
summary: نفس React، لكن بعناصر الجهاز بدل عناصر HTML.
minutes: 12
---
React Native تستخدم المكوّنات والحالة والخطافات نفسها. الفرق أن النتيجة عناصر iOS وAndroid حقيقية، فلا يوجد \`<div>\` ولا CSS.

| الويب | React Native |
|---|---|
| \`<div>\` | \`<View>\` |
| \`<p>\` و\`<span>\` و\`<h1>\` | \`<Text>\` |
| \`<button>\` | \`<Pressable>\` |
| \`<input>\` | \`<TextInput>\` |
| \`<img>\` | \`<Image>\` |
| \`onClick\` | \`onPress\` |

\`\`\`native live
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>أهلًا بالموبايل</Text>
      <Pressable style={styles.button} onPress={() => setCount(count + 1)}>
        <Text style={styles.label}>ضغطت {count}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  title: { fontSize: 24, fontWeight: '600' },
  button: { backgroundColor: '#0b7a5a', paddingVertical: 12, paddingHorizontal: 28, borderRadius: 10 },
  label: { color: 'white', fontSize: 16 },
});
\`\`\`

:::warning كل نص داخل Text
كتابة نص مباشرة داخل \`<View>\` توقف التطبيق على الجهاز: \`Text strings must be rendered within a <Text> component\`. وهذا يشمل \`{count && <X />}\` عندما يكون العدد 0.
:::

## التجربة على هاتفك

\`\`\`text
npx create-expo-app@latest my-app
cd my-app
npx expo start
\`\`\`

ثم افتح تطبيق Expo Go وصوّر الرمز.

:::note المعاينة هنا
المعاينة في هذا المسار تستخدم \`react-native-web\`، فهي قريبة جدًا من الجهاز لكنها ليست هو. الكاميرا والإشعارات والاهتزاز تجربها على هاتفك.
:::

:::quiz
أي كود يعمل على الجهاز؟
- [ ] \`<View>أهلًا</View>\`
- [x] \`<View><Text>أهلًا</Text></View>\`
- [ ] \`<div><Text>أهلًا</Text></div>\`
> النص داخل \`Text\`، و\`div\` غير موجود على الموبايل.
:::

:::exercise native شاشة ترحيب
1. \`View\` تملأ الشاشة (\`flex: 1\`) ومحتواها في الوسط.
2. \`Text\` فيه \`مرحبًا\`، وله \`testID="title"\` وحجم خط 28.
3. \`Pressable\` له \`testID="toggle"\` يبدّل النص بين \`مرحبًا\` و\`مع السلامة\`.
\`\`\`native starter
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View>
      <Text testID="title">مرحبًا</Text>
    </View>
  );
}
\`\`\`
\`\`\`native solution
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [hello, setHello] = useState(true);
  return (
    <View style={styles.screen}>
      <Text testID="title" style={styles.title}>{hello ? 'مرحبًا' : 'مع السلامة'}</Text>
      <Pressable testID="toggle" onPress={() => setHello(!hello)}>
        <Text>بدّل</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28 },
});
\`\`\`
\`\`\`js check
const id = (n) => \`[data-testid="\${n}"]\`
test('النص في البداية وحجمه', () => equal([text(id('title')), css(id('title'), 'font-size')], ['مرحبًا', '28px']))
test('المحتوى في وسط الشاشة', () => { const r = $(id('title')).parentElement; return css(r, 'justify-content') === 'center' && css(r, 'align-items') === 'center' && r.getBoundingClientRect().height > 100 })
test('الضغط يبدّل النص', async () => { await click(id('toggle')); return equal(text(id('title')), 'مع السلامة') })
test('والضغط ثانية يعيده', async () => { await click(id('toggle')); return equal(text(id('title')), 'مرحبًا') })
\`\`\`
:::
`;export{e as default};