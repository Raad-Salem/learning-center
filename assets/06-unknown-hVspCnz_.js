var e=`---
title: بيانات من الخارج
summary: unknown بدل any، والتحقق من الشكل قبل الثقة.
minutes: 14
---
- \`any\`: يوقف الفحص كليًا، وينتشر في كل ما يلمسه.
- \`unknown\`: لا أعرف نوعه، فلن أستخدمه حتى أفحصه.

\`\`\`ts live
function readName(data: unknown): string {
  if (typeof data === 'object' && data !== null && 'name' in data && typeof data.name === 'string') {
    return data.name;
  }
  return 'مجهول';
}

console.log(readName({ name: 'ليلى' }));
console.log(readName('نص'), readName(null), readName({ name: 5 }));
\`\`\`

\`response.json()\` تعيد \`any\`. لذلك هذا السطر كذبة صغيرة: \`const user: User = await response.json()\`. المترجم سعيد، والبيانات قد تكون أي شيء.

## الحل العملي: مخطط

مكتبة \`zod\` تفحص وقت التشغيل، وتعطيك النوع من نفس المخطط:

\`\`\`ts
import { z } from 'zod';

const User = z.object({
  id: z.number(),
  name: z.string().min(1),
  email: z.email(),
});
type User = z.infer<typeof User>;

const user = User.parse(await response.json()); // ترمي خطأ واضحًا إذا اختلف الشكل
\`\`\`

الخطأ في \`catch\` نوعه \`unknown\` أيضًا، لأن أي شيء يمكن أن يُرمى:

\`\`\`ts
catch (error) {
  const message = error instanceof Error ? error.message : 'خطأ غير متوقع';
}
\`\`\`

:::quiz
أين تضع الفحص بـ zod؟
- [ ] في كل دالة
- [x] عند حدود التطبيق: رد الـ API، ومدخلات النموذج، ومتغيرات البيئة
- [ ] فقط في الاختبارات
> بعد أن تُفحص البيانات عند الدخول، تكفي الأنواع في الداخل.
:::

:::exercise ts محلل الإعدادات
اكتب \`parseSettings(json)\`:

- تأخذ نصًا وتعيد \`Settings\`.
- إذا كان النص ليس JSON، أو \`theme\` ليست \`light\` أو \`dark\`، أو \`volume\` ليست رقمًا بين 0 و100، تعيد \`DEFAULTS\`.
\`\`\`ts starter
type Settings = { theme: 'light' | 'dark'; volume: number };
const DEFAULTS: Settings = { theme: 'light', volume: 50 };

function parseSettings(json: string): Settings {
  return JSON.parse(json);
}
\`\`\`
\`\`\`ts solution
type Settings = { theme: 'light' | 'dark'; volume: number };
const DEFAULTS: Settings = { theme: 'light', volume: 50 };

function isSettings(data: unknown): data is Settings {
  return (
    typeof data === 'object' && data !== null &&
    'theme' in data && (data.theme === 'light' || data.theme === 'dark') &&
    'volume' in data && typeof data.volume === 'number' && data.volume >= 0 && data.volume <= 100
  );
}

function parseSettings(json: string): Settings {
  try {
    const data: unknown = JSON.parse(json);
    return isSettings(data) ? data : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}
\`\`\`
\`\`\`js check
test('إعدادات صحيحة', () => equal(parseSettings('{"theme":"dark","volume":10}'), { theme: 'dark', volume: 10 }))
test('نص تالف', () => equal(parseSettings('{oops'), DEFAULTS))
test('لون غير معروف', () => equal(parseSettings('{"theme":"blue","volume":10}'), DEFAULTS))
test('صوت خارج المدى', () => equal(parseSettings('{"theme":"dark","volume":500}'), DEFAULTS))
test('صوت كنص', () => equal(parseSettings('{"theme":"dark","volume":"10"}'), DEFAULTS))
test('القيمة null', () => equal(parseSettings('null'), DEFAULTS))
\`\`\`
\`\`\`hint
افصل الفحص في دالة \`isSettings(data: unknown): data is Settings\`.
\`\`\`
:::
`;export{e as default};