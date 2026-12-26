import { useEffect, useMemo, useRef, useState } from 'react';
import { STEP_LIMIT, type Step } from '../engines/types.ts';
import { highlight } from '../lib/highlight.ts';
import { tell } from '../lib/steps.ts';
import { Markdown } from './Markdown.tsx';

/** Plays a finished run back one line at a time, and says in words what each line did. */
export function Stepper({ film, lang }: { film: { steps: Step[]; code: string; printed: string[] }; lang: string }) {
  const story = useMemo(() => tell(film.steps, film.code, film.printed), [film]);
  const lines = useMemo(() => film.code.split('\n').map((line) => highlight(line, lang)), [film, lang]);
  const [at, setAt] = useState(0);
  const now = story[at];
  const current = useRef<HTMLLIElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // Moves the code only. scrollIntoView would drag the whole page along.
    if (list.current && current.current) list.current.scrollTop = current.current.offsetTop - list.current.clientHeight / 2;
  }, [at]);
  if (!now) return null;
  const printed = film.printed.slice(0, now.logs);
  return (
    <section className="stepper" aria-label="الكود خطوة خطوة">
      <ol className="step-code" dir="ltr" ref={list}>
        {lines.map((html, i) => (
          <li key={i} ref={i + 1 === now.line ? current : undefined} className={i + 1 === now.line ? 'now' : undefined} aria-current={i + 1 === now.line ? 'step' : undefined}>
            <code dangerouslySetInnerHTML={{ __html: html || ' ' }} />
          </li>
        ))}
      </ol>
      <div className="step-said" role="status">
        <strong>السطر {now.line}{now.place && <>، داخل <code dir="ltr">{now.place}</code></>}</strong>
        {now.said.map((text) => <span key={text}><Markdown inline text={text} /></span>)}
      </div>
      <div className="actions">
        <button type="button" disabled={at === 0} onClick={() => setAt(at - 1)}>السابق</button>
        <button type="button" className="primary" disabled={at === story.length - 1} onClick={() => setAt(at + 1)}>الخطوة التالية</button>
        <label className="step-range">
          <span>{at + 1} من {story.length}</span>
          <input type="range" min={0} max={story.length - 1} value={at} aria-label="الخطوة" onChange={(event) => setAt(Number(event.target.value))} />
        </label>
      </div>
      {film.steps.length >= STEP_LIMIT && <p className="quiet">هذه أول {STEP_LIMIT} خطوة فقط.</p>}
      <div className="step-state">
        <div>
          <h4>المتغيرات الآن</h4>
          {now.vars.length ? (
            <dl dir="ltr">
              {now.vars.map(({ name, value, fresh }) => <div key={name} className={fresh ? 'fresh' : undefined}><dt>{name}</dt><dd dir="auto">{value}</dd></div>)}
            </dl>
          ) : <p className="quiet">لا متغيرات بعد.</p>}
        </div>
        <div>
          <h4>ما طُبع حتى الآن</h4>
          {printed.length ? <div className="console" dir="ltr">{printed.map((text, i) => <pre key={i} dir="auto">{text || ' '}</pre>)}</div> : <p className="quiet">لا شيء بعد.</p>}
        </div>
      </div>
    </section>
  );
}
