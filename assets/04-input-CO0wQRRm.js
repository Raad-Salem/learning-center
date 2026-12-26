var e=`---
title: الإدخال والضغط
summary: حقول بلوحة مفاتيح مناسبة، وأزرار تستجيب باللمس.
minutes: 13
---
\`\`\`native live
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function App() {
  const [phone, setPhone] = useState('');
  const valid = /^07[789]\\d{7}$/.test(phone);

  return (
    <View style={styles.screen}>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="07XXXXXXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={10}
        accessibilityLabel="رقم الهاتف"
      />
      <Pressable
        disabled={!valid}
        onPress={() => console.log('أرسلنا الرمز إلى', phone)}
        style={({ pressed }) => [styles.button, !valid && styles.off, pressed && styles.pressed]}
      >
        <Text style={styles.label}>أرسل الرمز</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, gap: 12 },
  input: { borderWidth: 1, borderColor: '#b8c4d1', borderRadius: 10, padding: 14, fontSize: 18 },
  button: { backgroundColor: '#1d63c9', borderRadius: 10, padding: 14, alignItems: 'center' },
  off: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.98 }] },
  label: { color: 'white', fontWeight: '600' },
});
\`\`\`

- \`onChangeText\` تعطيك النص مباشرة، بلا \`event.target.value\`.
- \`secureTextEntry\` لكلمة السر.
- \`returnKeyType\` و\`onSubmitEditing\` لزر الإدخال في لوحة المفاتيح.
- \`style\` في \`Pressable\` قد تكون دالة تعرف هل الزر مضغوط.

## لوحة المفاتيح تغطي الحقل

غلّف النموذج بـ \`KeyboardAvoidingView\`، وعلى iOS أعطه \`behavior="padding"\`. وداخل \`ScrollView\` أضف \`keyboardShouldPersistTaps="handled"\` حتى تعمل الأزرار من أول ضغطة.

:::note مساحة اللمس
أقل مساحة مريحة للإصبع 44 في 44. إذا كانت الأيقونة أصغر، أضف \`hitSlop={12}\`.
:::

:::exercise native تسجيل الدخول
1. حقلان: \`testID="email"\` و\`testID="password"\` (مخفي).
2. الزر \`testID="submit"\` معطّل حتى يحتوي البريد \`@\` وتكون كلمة السر 8 أحرف على الأقل.
3. عند الضغط يظهر \`testID="message"\` فيه \`أهلًا\` ثم البريد.
\`\`\`native starter
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 20, gap: 12 }}>
    </View>
  );
}
\`\`\`
\`\`\`native solution
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const ready = email.includes('@') && password.length >= 8;

  return (
    <View style={{ padding: 20, gap: 12 }}>
      <TextInput testID="email" accessibilityLabel="البريد" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TextInput testID="password" accessibilityLabel="كلمة السر" value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable testID="submit" disabled={!ready} onPress={() => setMessage(\`أهلًا \${email}\`)}>
        <Text>دخول</Text>
      </Pressable>
      {message !== '' && <Text testID="message">{message}</Text>}
    </View>
  );
}
\`\`\`
\`\`\`js check
const id = (n) => \`[data-testid="\${n}"]\`
const off = () => $(id('submit')).getAttribute('aria-disabled') === 'true' || $(id('submit')).disabled === true
test('كلمة السر مخفية', () => equal($(id('password')).type, 'password'))
test('الزر معطّل في البداية', () => off())
test('ما زال معطّلًا مع كلمة سر قصيرة', async () => { await type(id('email'), 'laila@mail.com'); await type(id('password'), '123'); return off() })
test('يعمل عند اكتمال البيانات', async () => { await type(id('password'), '12345678'); return !off() })
test('الرسالة', async () => { await click(id('submit')); return equal(text(id('message')), 'أهلًا laila@mail.com') })
\`\`\`
:::
`;export{e as default};