var e=`---
title: مشروع: مدير مهام
summary: إضافة وتعديل وتصفية وحذف، بكل ما تعلمته في المسار.
minutes: 45
---
:::exercise react مدير المهام
1. نموذج فيه \`<input name="title">\` وزر \`أضف\`. لا تُضاف مهمة فارغة أو مسافات فقط، ويُمسح الحقل بعد الإضافة.
2. كل مهمة \`<li>\` فيها checkbox ونصها وزر \`احذف\`.
3. المهمة المكتملة لها \`className="done"\`.
4. \`<select>\` بقيم \`all\` و\`open\` و\`done\` يصفّي القائمة.
5. \`<p role="status">\` فيه \`بقي N\`، وN عدد غير المكتمل من **كل** المهام.
6. لا حالة زائدة: العدد والقائمة الظاهرة محسوبان.
\`\`\`react starter
import { useState } from 'react';

type Task = { id: string; title: string; done: boolean };

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);

  return (
    <>
      <form>
        <input name="title" aria-label="مهمة جديدة" />
        <button>أضف</button>
      </form>
    </>
  );
}
\`\`\`
\`\`\`react solution
import { useState } from 'react';

type Task = { id: string; title: string; done: boolean };
type Filter = 'all' | 'open' | 'done';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const shown = tasks.filter((t) => filter === 'all' || t.done === (filter === 'done'));
  const left = tasks.filter((t) => !t.done).length;

  function add(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setTasks([...tasks, { id: crypto.randomUUID?.() ?? String(Math.random()), title: title.trim(), done: false }]);
    setTitle('');
  }
  const toggle = (id: string) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id: string) => setTasks(tasks.filter((t) => t.id !== id));

  return (
    <>
      <form onSubmit={add}>
        <input name="title" aria-label="مهمة جديدة" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button>أضف</button>
      </form>
      <select aria-label="التصفية" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
        <option value="all">الكل</option>
        <option value="open">الباقية</option>
        <option value="done">المكتملة</option>
      </select>
      <ul>
        {shown.map((task) => (
          <li key={task.id} className={task.done ? 'done' : undefined}>
            <label><input type="checkbox" checked={task.done} onChange={() => toggle(task.id)} /> {task.title}</label>{' '}
            <button type="button" onClick={() => remove(task.id)}>احذف</button>
          </li>
        ))}
      </ul>
      <p role="status">بقي {left}</p>
    </>
  );
}
\`\`\`
\`\`\`js check
const add = async (t) => { await type('input[name=title]', t); await click('form button') }
const items = () => $$('li').map(l => text(l))
test('الإضافة ومسح الحقل', async () => { await add('ادرس JSX'); await add('اكتب مشروعًا'); return items().length === 2 && items()[0].includes('ادرس JSX') && $('input[name=title]').value === '' })
test('لا مهام فارغة', async () => { await add('   '); await add(''); return items().length === 2 })
test('إكمال مهمة', async () => { await click('li [type=checkbox]'); return $$('li')[0].className === 'done' && equal(text('[role=status]'), 'بقي 1') })
test('تصفية المكتملة', async () => { await type('select', 'done'); return items().length === 1 && items()[0].includes('JSX') && equal(text('[role=status]'), 'بقي 1') })
test('تصفية الباقية', async () => { await type('select', 'open'); return items().length === 1 && items()[0].includes('مشروع') })
test('الحذف', async () => { await type('select', 'all'); await click('li button'); return items().length === 1 && items()[0].includes('مشروع') })
\`\`\`
\`\`\`hint
ابدأ بالإضافة والعرض فقط، ثم تحقق. بعدها أضف ميزة واحدة في كل مرة.
\`\`\`
:::

الخطوة التالية: انقله إلى مشروع Vite حقيقي على جهازك، واحفظ المهام في \`localStorage\` داخل خطاف \`useStoredState\`. ثم انتقل إلى React Native، وسترى أنك تعرف نصفها.
`;export{e as default};