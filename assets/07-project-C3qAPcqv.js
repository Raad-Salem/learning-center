var e=`---
title: مشروع: سلة بأنواع كاملة
summary: منطق سلة مشتريات لا يقبل حالة خاطئة، جاهز لتستخدمه React.
minutes: 25
---
ستكتب **reducer**: دالة تأخذ الحالة وفعلًا، وتعيد حالة جديدة. نفس الدالة يمكن تمريرها إلى \`useReducer\` في React كما هي.

:::exercise ts cartReducer
1. \`CartItem\`: \`id\` رقم، و\`name\` نص، و\`price\` رقم، و\`quantity\` رقم.
2. \`CartAction\` اتحاد مميّز بالخاصية \`type\`:
   - \`'add'\` معها \`product\` (كل حقول \`CartItem\` ما عدا \`quantity\`)
   - \`'remove'\` معها \`id\`
   - \`'setQuantity'\` معها \`id\` و\`quantity\`
   - \`'clear'\`
3. \`cartReducer(items, action)\`:
   - \`add\`: تضيف بكمية 1، أو تزيد الموجود.
   - \`setQuantity\`: صفر أو أقل يحذف المنتج.
4. \`cartTotal(items)\`: المجموع.

لا تعدّل المصفوفة الأصلية.
\`\`\`ts starter
type CartItem = {};
type CartAction = {};

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  return items;
}

function cartTotal(items: CartItem[]): number {
  return 0;
}
\`\`\`
\`\`\`ts solution
type CartItem = { id: number; name: string; price: number; quantity: number };

type CartAction =
  | { type: 'add'; product: Omit<CartItem, 'quantity'> }
  | { type: 'remove'; id: number }
  | { type: 'setQuantity'; id: number; quantity: number }
  | { type: 'clear' };

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      const { product } = action;
      return items.some((item) => item.id === product.id)
        ? items.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...items, { ...product, quantity: 1 }];
    }
    case 'remove':
      return items.filter((item) => item.id !== action.id);
    case 'setQuantity':
      return action.quantity <= 0
        ? items.filter((item) => item.id !== action.id)
        : items.map((item) => (item.id === action.id ? { ...item, quantity: action.quantity } : item));
    case 'clear':
      return [];
  }
}

function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
\`\`\`
\`\`\`js check
//+ التفريغ بلا بيانات :: cartReducer([], { type: 'clear' });
//- فعل غير معروف مرفوض :: cartReducer([], { type: 'pay' });
//- الحذف يحتاج id :: cartReducer([], { type: 'remove' });
//- الإضافة بلا كمية :: cartReducer([], { type: 'add', product: { id: 1, name: 'x', price: 1, quantity: 5 } });
const router = { id: 1, name: 'راوتر', price: 89 }
const start = [{ ...router, quantity: 2 }]
test('إضافة منتج جديد', () => equal(cartReducer([], { type: 'add', product: router }), [{ ...router, quantity: 1 }]))
test('إضافة موجود تزيد الكمية', () => equal(cartReducer(start, { type: 'add', product: router })[0].quantity, 3))
test('تعديل الكمية', () => equal(cartReducer(start, { type: 'setQuantity', id: 1, quantity: 7 })[0].quantity, 7))
test('كمية صفر تحذف', () => equal(cartReducer(start, { type: 'setQuantity', id: 1, quantity: 0 }), []))
test('الحذف والتفريغ', () => equal([cartReducer(start, { type: 'remove', id: 1 }), cartReducer(start, { type: 'clear' })], [[], []]))
test('المجموع', () => equal(cartTotal([{ ...router, quantity: 2 }, { id: 2, name: 'y', price: 5, quantity: 3 }]), 193))
test('الأصل لم يتغير', () => equal(start, [{ ...router, quantity: 2 }]))
\`\`\`
\`\`\`hint
اكتب الأنواع أولًا. بعدها سيقترح المحرر الحالات داخل \`switch (action.type)\`، وستكتشف ما نسيته.
\`\`\`
:::
`;export{e as default};