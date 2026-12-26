var e=`---
title: التنسيق والتخطيط
summary: StyleSheet وflex، وفروق مهمة عن CSS.
minutes: 14
---
- التنسيق كائنات JavaScript، والأسماء camelCase: \`backgroundColor\`.
- الأرقام بلا وحدة، وتعني وحدات مستقلة عن كثافة الشاشة.
- لا وراثة: لون \`View\` لا ينتقل إلى \`Text\` داخله.
- كل \`View\` هي flex، واتجاهها الافتراضي **عمود**.

\`\`\`native live
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.screen}>
      <View style={styles.header}><Text style={styles.white}>الرأس</Text></View>
      <View style={styles.body}><Text>المحتوى يأخذ الباقي</Text></View>
      <View style={styles.tabs}>
        <Text>الرئيسية</Text><Text>السلة</Text><Text>حسابي</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { backgroundColor: '#14213d', padding: 16 },
  white: { color: 'white' },
  body: { flex: 1, padding: 16, backgroundColor: '#f4f7f9' },
  tabs: { flexDirection: 'row', justifyContent: 'space-around', padding: 14 },
});
\`\`\`

الشاشة الكاملة: \`flex: 1\` على الشاشة، و\`flex: 1\` على الجزء الذي يتمدد.

## دمج الأنماط

\`style\` تقبل مصفوفة، والأخير يغلب: \`style={[styles.card, isActive && styles.active]}\`.

## الحواف والمساحة الآمنة

النوتش وشريط الإيماءات يغطيان حواف الشاشة. استخدم \`useSafeAreaInsets()\` من \`react-native-safe-area-context\`، أو \`SafeAreaView\` من نفس المكتبة.

## العربية

React Native يقلب الاتجاه عندما تكون لغة الجهاز عربية والتطبيق يدعم RTL. اكتب \`marginStart\` و\`paddingEnd\` بدل \`Left\` و\`Right\` ليعمل الاتجاهان.

:::quiz
تريد عنصرين جنبًا إلى جنب. ماذا تضيف على الأب؟
- [ ] \`display: 'flex'\`
- [x] \`flexDirection: 'row'\`
- [ ] \`float: 'left'\`
> كل \`View\` هي flex أصلًا، لكنها عمود.
:::

:::exercise native بطاقة منتج
للعنصر \`testID="card"\`:

1. صف أفقي، ومحاذاته العمودية في الوسط، ومسافة 12.
2. حشوة 16 وزوايا دائرية 12.
3. \`testID="info"\` يأخذ كل المساحة الباقية.
4. \`testID="price"\` لونه \`#0b7a5a\` وخطه \`'700'\`.
\`\`\`native starter
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View testID="card">
      <View style={styles.photo} />
      <View testID="info">
        <Text>راوتر AX3000</Text>
        <Text>Wi-Fi 6</Text>
      </View>
      <Text testID="price">89</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { width: 56, height: 56, backgroundColor: '#ccd6e0' },
});
\`\`\`
\`\`\`native solution
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View testID="card" style={styles.card}>
      <View style={styles.photo} />
      <View testID="info" style={styles.info}>
        <Text>راوتر AX3000</Text>
        <Text>Wi-Fi 6</Text>
      </View>
      <Text testID="price" style={styles.price}>89</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, backgroundColor: 'white' },
  photo: { width: 56, height: 56, backgroundColor: '#ccd6e0' },
  info: { flex: 1 },
  price: { color: '#0b7a5a', fontWeight: '700' },
});
\`\`\`
\`\`\`js check
const id = (n) => \`[data-testid="\${n}"]\`
test('صف محاذى في الوسط', () => css(id('card'), 'flex-direction') === 'row' && css(id('card'), 'align-items') === 'center')
test('المسافة 12', () => equal(css(id('card'), 'column-gap'), '12px'))
test('الحشوة والزوايا', () => css(id('card'), 'padding-top') === '16px' && css(id('card'), 'border-top-left-radius') === '12px')
test('المعلومات تأخذ الباقي', () => css(id('info'), 'flex-grow') === '1')
test('السعر', () => css(id('price'), 'color') === 'rgb(11, 122, 90)' && css(id('price'), 'font-weight') === '700')
\`\`\`
:::
`;export{e as default};