import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import terms from '../../content/glossary.json';
import { Markdown } from '../components/Markdown.tsx';

interface Term {
  en: string;
  ar: string;
  about: string;
  group: string;
  /** "track/lesson" where the term is taught. */
  lesson?: string;
}

const all = terms as Term[];
const groups = [...new Set(all.map((t) => t.group))];
/** Searching should not care about hamzas, short vowels or the final ta marbuta. */
const plain = (text: string) => text.toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

export function Glossary() {
  const [query, setQuery] = useState('');
  const found = useMemo(() => all.filter((t) => plain(`${t.en} ${t.ar} ${t.about}`).includes(plain(query.trim()))), [query]);
  return (
    <main className="track">
      <title>المصطلحات - مركز التعلّم</title>
      <h1>المصطلحات</h1>
      <p className="lead">كلمات ستسمعها كثيرًا، بشرح من جملة أو جملتين. لا تحفظها، ارجع إليها عند الحاجة.</p>
      <div className="filters">
        <label><span>ابحث</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="مثل: API أو خادم" /></label>
      </div>
      <p className="quiet">تبحث عن وسم في HTML؟ <Link to="/html-elements">افتح مرجع العناصر</Link>.</p>
      {found.length === 0 && <p>لا يوجد مصطلح بهذا الاسم. جرّب كلمة أقصر، أو اكتبه بالإنجليزية.</p>}
      {groups.map((group) => {
        const here = found.filter((t) => t.group === group);
        return here.length > 0 && (
          <section key={group} className="terms">
            <h2>{group}</h2>
            <dl>
              {here.map((term) => (
                <div key={term.en}>
                  <dt><bdi>{term.en}</bdi> <span>{term.ar}</span></dt>
                  <dd><Markdown inline text={term.about} /> {term.lesson && <Link to={`/t/${term.lesson}`}>الدرس<span className="visually-hidden">: {term.ar}</span></Link>}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </main>
  );
}
