import { useMemo, useState } from 'react';
import elements from '../../content/html/elements.json';
import { LiveExample } from '../components/Workbench.tsx';

interface Element {
  tag: string;
  group: string;
  about: string;
  example: string;
}

const list = (elements as Element[]).toSorted((a, b) => a.tag.localeCompare(b.tag, 'en'));
const groups = [...new Set((elements as Element[]).map((e) => e.group))];

export function HtmlElements() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [open, setOpen] = useState<string>();
  const found = useMemo(() => {
    const text = query.trim().toLowerCase().replace(/[<>/]/g, '');
    return list.filter((e) => (!group || e.group === group) && (!text || e.tag.includes(text) || e.about.includes(text)));
  }, [query, group]);
  return (
    <main className="track">
      <title>عناصر HTML من A إلى Z</title>
      <h1>عناصر HTML من A إلى Z</h1>
      <p>{list.length} عنصرًا. ابحث بالاسم أو بالوظيفة، وافتح أي عنصر لتجرّبه.</p>
      <div className="filters">
        <label><span>ابحث</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="مثل: video أو قائمة" /></label>
        <label><span>النوع</span>
          <select value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">كل الأنواع</option>
            {groups.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
      </div>
      {found.length === 0 && <p>لا يوجد عنصر بهذا الوصف. جرّب كلمة أقصر أو اختر كل الأنواع.</p>}
      <ul className="elements">
        {found.map((element) => (
          <li key={element.tag}>
            <button type="button" className="plain" aria-expanded={open === element.tag} onClick={() => setOpen(open === element.tag ? undefined : element.tag)}>
              <code dir="ltr">&lt;{element.tag}&gt;</code>
              <span>{element.about}</span>
              <small>{element.group}</small>
            </button>
            {open === element.tag && <LiveExample engine="html" code={element.example} setup="" />}
          </li>
        ))}
      </ul>
    </main>
  );
}
