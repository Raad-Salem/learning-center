var e=`---
title: الجهاز والتخزين والنشر
summary: الأذونات، والحفظ على الهاتف، والطريق من الكود إلى المتجر.
minutes: 13
---
## الحفظ

| المكتبة | تناسب |
|---|---|
| \`@react-native-async-storage/async-storage\` | إعدادات وبيانات غير حساسة |
| \`expo-secure-store\` | رموز الدخول، مشفّرة |
| \`expo-sqlite\` | بيانات كثيرة وبحث بلا إنترنت |

كلها غير متزامنة: \`await AsyncStorage.setItem('theme', 'dark')\`. ولا يوجد \`localStorage\` على الموبايل.

## الأذونات

اطلب الإذن عندما يحتاجه المستخدم، لا عند فتح التطبيق. وتوقع الرفض:

\`\`\`tsx
import * as ImagePicker from 'expo-image-picker';

async function takePhoto() {
  const { granted, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) {
    if (!canAskAgain) Linking.openSettings(); // رُفض نهائيًا، فالحل من الإعدادات
    return;
  }
  const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
  if (!result.canceled) setPhoto(result.assets[0].uri);
}
\`\`\`

## اختلاف النظامين

\`Platform.OS\` تساوي \`'ios'\` أو \`'android'\`، و\`Platform.select({ ios: ..., android: ... })\` تختار بينهما. ولملف كامل مختلف: \`Button.ios.tsx\` و\`Button.android.tsx\`.

## من الكود إلى المتجر

\`\`\`text
npx eas build --platform all      يبني التطبيق على السحابة
npx eas submit                    يرسله إلى المتجر
npx eas update                    يحدّث JavaScript بلا مراجعة المتجر
\`\`\`

\`eas update\` تكفي لتعديل كود JavaScript والصور. أما إضافة مكتبة فيها كود أصلي، أو تغيير الأذونات، فتحتاج بناءً جديدًا ومراجعة.

:::quiz
أين تحفظ رمز تسجيل الدخول؟
- [ ] \`AsyncStorage\`
- [x] \`expo-secure-store\`
- [ ] متغير في الكود
> تستخدم Keychain على iOS وKeystore على Android، أما \`AsyncStorage\` فنص غير مشفّر.
:::

:::quiz
أضفت مكتبة كاميرا جديدة فيها كود أصلي. كيف تصل للمستخدمين؟
- [ ] \`eas update\`
- [x] \`eas build\` ثم \`eas submit\`
- [ ] لا حاجة لشيء
> التحديث السريع ينقل JavaScript فقط، والكود الأصلي جزء من التطبيق المبني.
:::
`;export{e as default};