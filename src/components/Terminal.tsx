import { useEffect, useRef, useState } from 'react';
import type { Exercise } from '../content/types.ts';
import { checkSession, openSession } from '../engines/ios.ts';
import type { TestResult } from '../engines/types.ts';
import { progress, useProgress } from '../lib/progress.ts';
import { Markdown } from './Markdown.tsx';
import { Checks, Solution } from './Workbench.tsx';

interface Entry {
  prompt: string;
  command: string;
  output: string;
}

/** A Cisco device console. With an exercise it can also check the resulting configuration. */
export function Terminal({ setup, exercise, activity }: { setup: string; exercise?: Exercise; activity?: string }) {
  const [session, setSession] = useState(() => openSession(setup));
  const [entries, setEntries] = useState<Entry[]>([]);
  const [line, setLine] = useState('');
  const [recall, setRecall] = useState(0);
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [tests, setTests] = useState<TestResult[]>([]);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const solved = useProgress().solved[activity ?? ''];
  const passed = tests.length > 0 && tests.every((t) => t.ok);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [entries]);

  const submit = (command: string) => {
    const { prompt } = session;
    const output = session.execute(command);
    setEntries((all) => [...all, { prompt, command, output }]);
    setLine('');
    setRecall(0);
    setTests([]);
  };
  const browse = (step: number) => {
    const typed = entries.map((e) => e.command).filter(Boolean);
    const next = Math.min(typed.length, Math.max(0, recall + step));
    setRecall(next);
    setLine(next ? typed[typed.length - next]! : '');
  };
  const check = () => {
    const results = checkSession(session, exercise!.check);
    setTests(results);
    if (activity && results.every((t) => t.ok)) progress.solve(activity);
  };
  const reset = () => {
    setSession(openSession(setup));
    setEntries([]);
    setTests([]);
    input.current?.focus();
  };

  return (
    <section className="workbench exercise" aria-label={exercise ? `تمرين: ${exercise.title}` : 'جهاز Cisco للتجربة'}>
      {exercise && (
        <>
          <header>
            <h3>{exercise.title}</h3>
            {solved && <span className="solved">تم الحل</span>}
          </header>
          <Markdown text={exercise.body} />
        </>
      )}
      <div className="terminal" dir="ltr" ref={screen} onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }); }}>
        <div role="log">
          {entries.map((entry, i) => (
            <div key={i}>
              <pre>{entry.prompt} {entry.command}</pre>
              {entry.output && <pre className={entry.output.startsWith('% ') ? 'error' : 'reply'}>{entry.output}</pre>}
            </div>
          ))}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); submit(line); }}>
          <label>
            <span>{session.prompt}</span>
            <input
              ref={input}
              value={line}
              aria-label="أمر الجهاز"
              autoCapitalize="off"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                // Real IOS answers "?" the moment it is typed, without waiting for Enter.
                if (event.target.value.endsWith('?')) {
                  const command = event.target.value;
                  const { prompt } = session;
                  setEntries((all) => [...all, { prompt, command, output: session.execute(command) }]);
                  setLine(command.slice(0, -1));
                } else setLine(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowUp') { event.preventDefault(); browse(1); }
                if (event.key === 'ArrowDown') { event.preventDefault(); browse(-1); }
                if (event.ctrlKey && event.key.toLowerCase() === 'z') { event.preventDefault(); submit('end'); }
              }}
            />
          </label>
        </form>
      </div>
      <div className="actions">
        {exercise && <button type="button" className="primary" onClick={check}>تحقّق من الإعداد</button>}
        {exercise && hints < exercise.hints.length && <button type="button" onClick={() => setHints(hints + 1)}>{hints ? 'تلميح آخر' : 'أعطني تلميحًا'}</button>}
        {exercise && <button type="button" onClick={() => setShowSolution(!showSolution)}>{showSolution ? 'أخفِ الحل' : 'اعرض الحل'}</button>}
        <button type="button" onClick={reset}>أعد تشغيل الجهاز</button>
        <span className="quiet">اكتب <kbd dir="ltr">?</kbd> لعرض الأوامر المتاحة</span>
      </div>
      <Checks tests={tests} passed={passed} />
      {exercise && hints > 0 && (
        <ol className="hints">{exercise.hints.slice(0, hints).map((hint, i) => <li key={i}><Markdown text={hint} /></li>)}</ol>
      )}
      {exercise && showSolution && <Solution code={exercise.solution} lang="text" />}
    </section>
  );
}
