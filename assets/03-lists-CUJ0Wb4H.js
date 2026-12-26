var e=`---
title: القوائم الطويلة
summary: FlatList ترسم ما يظهر فقط، بدل ألف عنصر دفعة واحدة.
minutes: 13
---
\`ScrollView\` ترسم كل محتواها، وتناسب صفحة نص أو نموذجًا. أما قائمة بيانات فتحتاج \`FlatList\`، لأنها ترسم الظاهر وما حوله فقط:

\`\`\`native live
import { FlatList, StyleSheet, Text, View } from 'react-native';

const messages = Array.from({ length: 200 }, (_, i) => ({ id: String(i), text: \`رسالة \${i + 1}\` }));

export default function App() {
  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.row}><Text>{item.text}</Text></View>
      )}
      ItemSeparatorComponent={() => <View style={styles.line} />}
      ListHeaderComponent={<Text style={styles.title}>الرسائل</Text>}
      ListEmptyComponent={<Text>لا رسائل بعد</Text>}
    />
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '600', padding: 16 },
  row: { padding: 16 },
  line: { height: 1, backgroundColor: '#d3dce5' },
});
\`\`\`

خصائص تحتاجها غالبًا:

- \`onRefresh\` و\`refreshing\`: السحب للتحديث.
- \`onEndReached\`: تحميل الصفحة التالية.
- \`numColumns={2}\`: شبكة.

لا تضع \`FlatList\` داخل \`ScrollView\` بنفس الاتجاه، لأنها تفقد قدرتها على رسم الظاهر فقط. استخدم \`ListHeaderComponent\` لما فوقها.

:::quiz
صفحة فيها صورة منتج، ثم ألف تعليق. ما الأفضل؟
- [ ] \`ScrollView\` فيها الصورة و\`map\` للتعليقات
- [ ] \`ScrollView\` داخلها \`FlatList\`
- [x] \`FlatList\` للتعليقات، والصورة في \`ListHeaderComponent\`
> كل شيء يتحرك معًا، والرسم يبقى للظاهر فقط.
:::

:::exercise native قائمة جهات الاتصال
1. اعرض \`contacts\` بـ \`FlatList\`، ولكل صف اسم ورقم.
2. العنوان \`جهات الاتصال\` في رأس القائمة.
3. زر \`testID="clear"\` يفرّغ القائمة، فيظهر \`لا جهات اتصال\`.
\`\`\`native starter
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

const contacts = [
  { id: 'a', name: 'ليلى', phone: '0790000001' },
  { id: 'b', name: 'سامر', phone: '0790000002' },
  { id: 'c', name: 'نور', phone: '0790000003' },
];

export default function App() {
  return <View style={{ flex: 1 }} />;
}
\`\`\`
\`\`\`native solution
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

const contacts = [
  { id: 'a', name: 'ليلى', phone: '0790000001' },
  { id: 'b', name: 'سامر', phone: '0790000002' },
  { id: 'c', name: 'نور', phone: '0790000003' },
];

export default function App() {
  const [items, setItems] = useState(contacts);
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<Text>جهات الاتصال</Text>}
        ListEmptyComponent={<Text>لا جهات اتصال</Text>}
        renderItem={({ item }) => (
          <View style={{ padding: 12 }}>
            <Text>{item.name}</Text>
            <Text>{item.phone}</Text>
          </View>
        )}
      />
      <Pressable testID="clear" onPress={() => setItems([])}><Text>امسح الكل</Text></Pressable>
    </View>
  );
}
\`\`\`
\`\`\`js check
const page = () => text('#root')
test('استخدمت \`FlatList\`', () => /<FlatList/.test(source) && !/contacts\\.map/.test(source))
test('الأسماء والأرقام ظاهرة', () => ['ليلى', 'سامر', 'نور', '0790000003'].every(t => page().includes(t)))
test('عنوان القائمة', () => page().includes('جهات الاتصال') && /ListHeaderComponent/.test(source))
test('رسالة القائمة الفارغة', async () => { await click('[data-testid="clear"]'); return page().includes('لا جهات اتصال') && !page().includes('سامر') })
\`\`\`
:::
`;export{e as default};