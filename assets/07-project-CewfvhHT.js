var e=`---
title: مشروع: تطبيق مصاريف
summary: شاشتان وقائمة ومجموع ونموذج، بمكوّنات React Native.
minutes: 40
---
:::exercise native دفتر المصاريف
1. الشاشة الأولى: \`testID="total"\` فيه المجموع، و\`FlatList\` للمصاريف، وزر \`testID="new"\`.
2. \`testID="new"\` يفتح نموذجًا فيه \`testID="name"\` و\`testID="amount"\` وزرّا \`testID="save"\` و\`testID="cancel"\`.
3. \`save\` معطّل حتى يوجد اسم ومبلغ رقمي أكبر من صفر.
4. الحفظ يضيف المصروف **في أول** القائمة ويعود إليها. والإلغاء يعود بلا إضافة.
5. كل صف \`testID="row"\` فيه الاسم والمبلغ، والضغط المطوّل ليس مطلوبًا.
\`\`\`native starter
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Expense = { id: string; name: string; amount: number };

const initial: Expense[] = [
  { id: '1', name: 'قهوة', amount: 3 },
  { id: '2', name: 'بنزين', amount: 20 },
];

export default function App() {
  const [expenses, setExpenses] = useState(initial);
  return <View style={styles.screen} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
});
\`\`\`
\`\`\`native solution
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Expense = { id: string; name: string; amount: number };

const initial: Expense[] = [
  { id: '1', name: 'قهوة', amount: 3 },
  { id: '2', name: 'بنزين', amount: 20 },
];

function NewExpense({ onSave, onCancel }: { onSave: (name: string, amount: number) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const ready = name.trim() !== '' && Number(amount) > 0;
  return (
    <View style={styles.screen}>
      <TextInput testID="name" accessibilityLabel="الاسم" placeholder="على ماذا صرفت؟" style={styles.input} value={name} onChangeText={setName} />
      <TextInput testID="amount" accessibilityLabel="المبلغ" placeholder="المبلغ" style={styles.input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <Pressable testID="save" disabled={!ready} style={[styles.button, !ready && styles.off]} onPress={() => onSave(name.trim(), Number(amount))}>
        <Text style={styles.label}>احفظ</Text>
      </Pressable>
      <Pressable testID="cancel" onPress={onCancel}><Text>إلغاء</Text></Pressable>
    </View>
  );
}

export default function App() {
  const [expenses, setExpenses] = useState(initial);
  const [adding, setAdding] = useState(false);

  if (adding) {
    return (
      <NewExpense
        onCancel={() => setAdding(false)}
        onSave={(name, amount) => {
          setExpenses([{ id: String(Date.now()), name, amount }, ...expenses]);
          setAdding(false);
        }}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <Text testID="total" style={styles.total}>{expenses.reduce((sum, e) => sum + e.amount, 0)}</Text>
      <FlatList
        data={expenses}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <View testID="row" style={styles.row}>
            <Text>{item.name}</Text>
            <Text>{item.amount}</Text>
          </View>
        )}
      />
      <Pressable testID="new" style={styles.button} onPress={() => setAdding(true)}><Text style={styles.label}>مصروف جديد</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
  total: { fontSize: 40, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  input: { borderWidth: 1, borderColor: '#b8c4d1', borderRadius: 10, padding: 12 },
  button: { backgroundColor: '#0b7a5a', borderRadius: 10, padding: 14, alignItems: 'center' },
  off: { opacity: 0.4 },
  label: { color: 'white', fontWeight: '600' },
});
\`\`\`
\`\`\`js check
const id = (n) => \`[data-testid="\${n}"]\`
const rows = () => $$(id('row')).map(r => text(r))
const off = () => $(id('save')).getAttribute('aria-disabled') === 'true' || $(id('save')).disabled === true
test('المجموع والقائمة', () => text(id('total')).includes('23') && rows().length === 2)
test('فتح النموذج والزر معطّل', async () => { await click(id('new')); return !$(id('row')) && off() })
test('مبلغ غير رقمي مرفوض', async () => { await type(id('name'), 'غداء'); await type(id('amount'), 'خمسة'); return off() })
test('الحفظ يضيف في أول القائمة', async () => { await type(id('amount'), '7'); await click(id('save')); return rows().length === 3 && rows()[0].includes('غداء') && text(id('total')).includes('30') })
test('الإلغاء لا يضيف', async () => { await click(id('new')); await click(id('cancel')); return rows().length === 3 })
\`\`\`
\`\`\`hint
حالة \`adding\` من نوع boolean تكفي لتقرر أي شاشة تعرض.
\`\`\`
:::

لتحويله إلى تطبيق حقيقي: أنشئ مشروع Expo، وانسخ الكود إلى \`app/index.tsx\`، واحفظ المصاريف في \`AsyncStorage\`، ثم افصل النموذج في ملف شاشة خاص به.
`;export{e as default};