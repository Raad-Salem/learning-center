var e=`---
title: الأنواع العامة
summary: دالة تعمل مع أي نوع وتحافظ عليه، وقراءة <T> بلا خوف.
minutes: 14
---
دالة تعيد أول عنصر. ما نوع الناتج؟ يعتمد على المصفوفة:

\`\`\`ts live
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([10, 20]);       // number | undefined
const s = first(['أ', 'ب']);     // string | undefined
console.log(n?.toFixed(1), s?.length);
\`\`\`

\`T\` متغير للنوع، يُملأ عند الاستدعاء، وغالبًا وحده. لو كتبنا \`any\` لضاع النوع وضاعت معه الحماية.

## شرط على النوع

\`\`\`ts live
function byId<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

const products = [{ id: 1, name: 'راوتر' }, { id: 2, name: 'كابل' }];
console.log(byId(products, 2)?.name);
\`\`\`

\`T extends { id: number }\`: أي نوع، بشرط أن يكون فيه \`id\` رقمي.

و\`keyof\` تعطي أسماء خصائص نوع:

\`\`\`ts live
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

console.log(pluck([{ name: 'ليلى', age: 28 }], 'name'));
\`\`\`

:::fill
أكمل الدالة: تعيد آخر عنصر من مصفوفة أي نوع.
\`\`\`ts
function last<[[T]]>(items: [[T[]|Array<T>]]): T | [[undefined]] {
  return items.at(-1);
}
\`\`\`
> المصفوفة قد تكون فارغة، فالناتج قد يكون \`undefined\`.
:::

:::exercise ts تجميع حسب المفتاح
اكتب \`groupBy(items, getKey)\`:

- \`items\` مصفوفة أي نوع \`T\`.
- \`getKey\` دالة تأخذ \`T\` وتعيد نصًا.
- الناتج \`Record<string, T[]>\`.

مثال: تجميع المدن حسب أول حرف.
\`\`\`ts starter
function groupBy(items: any[], getKey: any): any {

}
\`\`\`
\`\`\`ts solution
function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  for (const item of items) {
    (groups[getKey(item)] ??= []).push(item);
  }
  return groups;
}
\`\`\`
\`\`\`js check
//+ النوع محفوظ داخل الناتج :: const g: Record<string, number[]> = groupBy([1, 2], (n) => String(n % 2));
//- لا تقبل خاصية غير موجودة :: groupBy([{ a: 1 }], (x) => x.b);
//- الناتج ليس any :: const bad: number = groupBy([1], () => 'k');
test('التجميع', () => equal(groupBy([1, 2, 3, 4], (n) => (n % 2 ? 'فردي' : 'زوجي')), { 'فردي': [1, 3], 'زوجي': [2, 4] }))
test('قائمة فارغة', () => equal(groupBy([], () => 'x'), {}))
\`\`\`
\`\`\`hint
التوقيع: \`function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]>\`.
\`\`\`
:::

:::project
\`useState<User | null>(null)\` و\`useQuery<Product[]>\` كلها أنواع عامة. أنت تملأ \`T\` بين \`< >\` عندما لا يستطيع المترجم استنتاجها.
:::
`;export{e as default};