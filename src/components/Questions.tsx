import { useMemo, useState } from 'react';
import type { Fill, Order, Predict, Quiz } from '../content/types.ts';
import { highlight } from '../lib/highlight.ts';
import { progress, useProgress } from '../lib/progress.ts';
import { Markdown } from './Markdown.tsx';

interface Props<T> {
  item: T;
  activity: string;
  onAnswer?: (right: boolean) => void;
}

/** Same shuffle for the same question, so options do not jump between visits. */
function shuffle<T>(items: T[], seed: string): T[] {
  let state = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const next = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const report = (activity: string, right: boolean, onAnswer?: (right: boolean) => void) => {
  if (right) progress.solve(activity);
  else progress.miss(activity);
  onAnswer?.(right);
};

function Verdict({ right, explain, retry }: { right: boolean; explain: string; retry: string }) {
  return (
    <div className={right ? 'verdict right' : 'verdict wrong'} role="status">
      <p>{right ? 'إجابة صحيحة.' : retry}</p>
      {right && explain && <Markdown text={explain} />}
    </div>
  );
}

export function QuizBlock({ item, activity, onAnswer }: Props<Quiz>) {
  const options = useMemo(() => shuffle(item.options, activity), [item, activity]);
  const [picked, setPicked] = useState<number>();
  const right = picked !== undefined && options[picked]!.correct;
  return (
    <fieldset className="question">
      <legend><Markdown text={item.question} /></legend>
      <div className="options">
        {options.map((option, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={picked === i}
            className={picked === i ? (option.correct ? 'right' : 'wrong') : undefined}
            disabled={right && picked !== i}
            onClick={() => { if (!right) { setPicked(i); report(activity, option.correct, onAnswer); } }}
          >
            <Markdown inline text={option.text} />
          </button>
        ))}
      </div>
      {picked !== undefined && <Verdict right={right} explain={item.explain} retry="ليست هذه. فكّر مرة ثانية واختر إجابة أخرى." />}
    </fieldset>
  );
}

const loose = (text: string) => text.trim().replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').replace(/[“”]/g, '"');

export function PredictBlock({ item, activity, onAnswer }: Props<Predict>) {
  const [answer, setAnswer] = useState('');
  const [verdict, setVerdict] = useState<boolean>();
  const [shown, setShown] = useState(false);
  const rows = item.answer.split('\n').length;
  return (
    <form className="question" onSubmit={(event) => { event.preventDefault(); const right = loose(answer) === loose(item.answer); setVerdict(right); report(activity, right, onAnswer); }}>
      <Markdown text={item.question || 'ماذا يطبع هذا الكود؟'} />
      <pre className="code" dir="ltr" tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlight(item.code, item.lang) }} /></pre>
      <label className="answer">
        <span>توقّعك للمخرجات{rows > 1 ? ' (كل سطر على حدة)' : ''}</span>
        <textarea dir="ltr" rows={Math.max(1, rows)} value={answer} spellCheck={false} onChange={(event) => { setAnswer(event.target.value); setVerdict(undefined); }} />
      </label>
      <div className="actions">
        <button type="submit" className="primary" disabled={!answer.trim()}>تحقّق من توقّعي</button>
        {verdict === false && <button type="button" onClick={() => setShown(true)}>اعرض المخرجات</button>}
      </div>
      {verdict !== undefined && <Verdict right={verdict} explain={item.explain} retry="المخرجات مختلفة. تتبّع الكود سطرًا سطرًا ثم حاول ثانية." />}
      {shown && !verdict && <><pre className="code" dir="ltr">{item.answer}</pre>{item.explain && <Markdown text={item.explain} />}</>}
    </form>
  );
}

export function FillBlock({ item, activity, onAnswer }: Props<Fill>) {
  const parts = useMemo(() => item.code.split(/\[\[(.+?)\]\]/), [item.code]);
  const blanks = parts.filter((_, i) => i % 2 === 1).map((text) => text.split('|'));
  const [answers, setAnswers] = useState<string[]>(() => blanks.map(() => ''));
  const [verdict, setVerdict] = useState<boolean[]>();
  const right = verdict?.every(Boolean) ?? false;
  return (
    <form
      className="question"
      onSubmit={(event) => {
        event.preventDefault();
        const results = blanks.map((accepted, i) => accepted.includes(answers[i]!.trim()));
        setVerdict(results);
        report(activity, results.every(Boolean), onAnswer);
      }}
    >
      <Markdown text={item.question || 'أكمل الفراغات.'} />
      <pre className="code" dir="ltr">
        <code>
          {parts.map((part, i) => {
            if (i % 2 === 0) return <span key={i} dangerouslySetInnerHTML={{ __html: highlight(part, item.lang) }} />;
            const n = (i - 1) / 2;
            return (
              <input
                key={i}
                aria-label={`الفراغ ${n + 1}`}
                className={verdict ? (verdict[n] ? 'right' : 'wrong') : undefined}
                style={{ inlineSize: `${Math.max(...blanks[n]!.map((a) => a.length)) + 3}ch` }}
                value={answers[n]}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                onChange={(event) => { setAnswers(answers.map((a, j) => (j === n ? event.target.value : a))); setVerdict(undefined); }}
              />
            );
          })}
        </code>
      </pre>
      <div className="actions">
        <button type="submit" className="primary">تحقّق من الفراغات</button>
        {verdict && !right && <button type="button" onClick={() => { setAnswers(blanks.map((b) => b[0]!)); setVerdict(undefined); }}>اعرض الإجابة</button>}
      </div>
      {verdict && <Verdict right={right} explain={item.explain} retry="بعض الفراغات غير صحيحة، وهي المحددة بالأحمر." />}
    </form>
  );
}

export function OrderBlock({ item, activity, onAnswer }: Props<Order>) {
  const [lines, setLines] = useState(() => {
    const mixed = shuffle(item.lines, activity);
    return mixed.join('\n') === item.lines.join('\n') ? [...mixed].reverse() : mixed;
  });
  const [verdict, setVerdict] = useState<boolean>();
  const move = (from: number, to: number) => {
    if (to < 0 || to >= lines.length) return;
    const next = [...lines];
    next.splice(to, 0, ...next.splice(from, 1));
    setLines(next);
    setVerdict(undefined);
  };
  const [dragged, setDragged] = useState<number>();
  return (
    <div className="question">
      <Markdown text={item.question || 'رتّب الأسطر.'} />
      <ol className="order" dir={item.lang === 'text' ? 'rtl' : 'ltr'}>
        {lines.map((line, i) => (
          <li
            key={line + i}
            draggable
            className={dragged === i ? 'dragged' : undefined}
            onDragStart={() => setDragged(i)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => { if (dragged !== undefined) move(dragged, i); setDragged(undefined); }}
            onDragEnd={() => setDragged(undefined)}
          >
            <code dangerouslySetInnerHTML={{ __html: highlight(line, item.lang) }} />
            <span>
              <button type="button" aria-label={`ارفع السطر ${i + 1}`} disabled={i === 0} onClick={() => move(i, i - 1)}>▲</button>
              <button type="button" aria-label={`أنزل السطر ${i + 1}`} disabled={i === lines.length - 1} onClick={() => move(i, i + 1)}>▼</button>
            </span>
          </li>
        ))}
      </ol>
      <div className="actions">
        <button type="button" className="primary" onClick={() => { const right = lines.join('\n') === item.lines.join('\n'); setVerdict(right); report(activity, right, onAnswer); }}>تحقّق من الترتيب</button>
        {verdict === false && <button type="button" onClick={() => { setLines(item.lines); setVerdict(undefined); }}>اعرض الترتيب الصحيح</button>}
      </div>
      {verdict !== undefined && <Verdict right={verdict} explain={item.explain} retry="الترتيب غير صحيح بعد. ابدأ بالسطر الذي لا يعتمد على غيره." />}
    </div>
  );
}

export function SolvedMark({ activity }: { activity: string }) {
  return useProgress().solved[activity] ? <span className="solved">تم الحل</span> : null;
}
