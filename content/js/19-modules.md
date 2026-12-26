---
title: الملفات والوحدات
summary: تقسيم الكود بـ import وexport، ودور npm وpackage.json.
minutes: 12
---
كل ملف وحدة مستقلة. ما لا تصدّره يبقى خاصًا.

```js
// price.js
export const TAX = 0.16;
export function withTax(price) {
  return price * (1 + TAX);
}

// cart.js
import { withTax } from './price.js';
console.log(withTax(100));
```

| الكتابة | الاستخدام |
|---|---|
| `export function a()` ثم `import { a }` | تصدير بالاسم. يمكن تصدير كثير من ملف واحد |
| `export default App` ثم `import App` | تصدير واحد أساسي، وتختار اسمه عند الاستيراد |
| `import { a as b }` | تغيير الاسم |
| `import * as price` | الكل في كائن واحد |
| `await import('./chart.js')` | تحميل عند الحاجة فقط |

المسار الذي يبدأ بـ `./` ملف عندك. أما `import { useState } from 'react'` فحزمة من `node_modules`.

## npm باختصار

```text
npm create vite@latest     مشروع جديد
npm install zod            أضف حزمة
npm install                ثبّت كل ما في package.json
npm run dev                شغّل أمر dev من scripts
```

- `package.json` قائمة الحزم والأوامر.
- `package-lock.json` النسخ الدقيقة. احفظه في Git.
- `node_modules` الحزم نفسها. لا تحفظه في Git أبدًا.

الرقم `^19.3.1` يعني: أي نسخة 19 أحدث من هذه. الأول للتغييرات الكاسرة، والثاني للمزايا، والثالث للإصلاحات.

:::fill
أكمل الاستيراد: المكوّن الأساسي من ملفه، ودالة بالاسم من ملف آخر.
```js
import [[Button]] from './Button.jsx';      // export default Button
import [[{ formatDate }]] from './dates.js'; // export function formatDate
```
> الـ default بلا أقواس، والتصدير بالاسم داخل `{ }`.
:::

:::quiz
زميلك نزّل مشروعك من GitHub، وظهر له `Cannot find module 'react'`. ماذا ينقصه؟
- [ ] أن ترفع `node_modules`
- [x] أن يشغّل `npm install`
- [ ] أن يشغّل `npm run build`
- [ ] أن يغيّر مسار الاستيراد
> `node_modules` لا تُرفع. `npm install` تبنيها من `package.json` و`package-lock.json`.
:::
