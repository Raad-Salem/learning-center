import { useEffect, useRef, useState } from 'react';
import type { Exercise } from '../content/types.ts';
import { checkSession, openSession } from '../engines/ios.ts';
import type { IosSession } from '../engines/ios-device.ts';
import type { ShellSession } from '../engines/shell/session.ts';
import { checkShell, openShell } from '../engines/shell.ts';
import type { TestResult } from '../engines/types.ts';
import { progress, useProgress } from '../lib/progress.ts';
import { Markdown } from './Markdown.tsx';
import { Checks, Explained, Solution } from './Workbench.tsx';

interface Entry {
  prompt: string;
  command: string;
  output: string;
  failed: boolean;
}

/** The two kinds of command line we can pretend to be. */
const machines = {
  ios: {
    label: 'جهاز Cisco للتجربة',
    input: 'أمر الجهاز',
    check: 'تحقّق من الإعداد',
    reset: 'أعد تشغيل الجهاز',
    open: (setup: string): IosSession | ShellSession => openSession(setup),
    test: (session: IosSession | ShellSession, check: string) => checkSession(session as IosSession, check),
  },
  shell: {
    label: 'Terminal للتجربة',
    input: 'أمر الـ Terminal',
    check: 'تحقّق من الحل',
    reset: 'ابدأ من جديد',
    open: (setup: string): IosSession | ShellSession => openShell(setup),
    test: (session: IosSession | ShellSession, check: string) => checkShell(session as ShellSession, check),
  },
};
export type Machine = keyof typeof machines;

/** A command line to practise on. With an exercise it can also check what the commands achieved. */
export function Terminal({ kind, setup, exercise, activity }: { kind: Machine; setup: string; exercise?: Exercise; activity?: string }) {
  const machine = machines[kind];
  const [session, setSession] = useState(() => machine.open(setup));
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
    const failed = 'failed' in session ? session.failed : output.startsWith('% ');
    setEntries((all) => (kind === 'shell' && command.trim() === 'clear' ? [] : [...all, { prompt, command, output, failed }]));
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
    const results = machine.test(session, exercise!.check);
    setTests(results);
    if (activity && results.every((t) => t.ok)) progress.solve(activity);
  };
  const reset = () => {
    setSession(machine.open(setup));
    setEntries([]);
    setTests([]);
    input.current?.focus();
  };

  return (
    <section className="workbench exercise" aria-label={exercise ? `تمرين: ${exercise.title}` : machine.label}>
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
              {entry.output && <pre className={entry.failed ? 'error' : 'reply'} dir="auto">{entry.output}</pre>}
              {entry.failed && i === entries.length - 1 && <Explained engine={kind} message={entry.output} />}
            </div>
          ))}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); submit(line); }}>
          <label>
            <span>{session.prompt}</span>
            <input
              ref={input}
              value={line}
              aria-label={machine.input}
              autoCapitalize="off"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                // Real IOS answers "?" the moment it is typed, without waiting for Enter.
                if (kind === 'ios' && event.target.value.endsWith('?')) {
                  const command = event.target.value;
                  const { prompt } = session;
                  setEntries((all) => [...all, { prompt, command, output: session.execute(command), failed: false }]);
                  setLine(command.slice(0, -1));
                } else setLine(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowUp') { event.preventDefault(); browse(1); }
                if (event.key === 'ArrowDown') { event.preventDefault(); browse(-1); }
                // Tab completes names like a real shell, and still leaves the box when there is nothing to complete.
                if (event.key === 'Tab' && !event.shiftKey && 'complete' in session && session.complete(line) !== line) { event.preventDefault(); setLine(session.complete(line)); }
                if (event.ctrlKey && event.key.toLowerCase() === 'z') { event.preventDefault(); submit('end'); }
              }}
            />
          </label>
        </form>
      </div>
      <div className="actions">
        {exercise && <button type="button" className="primary" onClick={check}>{machine.check}</button>}
        {exercise && hints < exercise.hints.length && <button type="button" onClick={() => setHints(hints + 1)}>{hints ? 'تلميح آخر' : 'أعطني تلميحًا'}</button>}
        {exercise && <button type="button" onClick={() => setShowSolution(!showSolution)}>{showSolution ? 'أخفِ الحل' : 'اعرض الحل'}</button>}
        <button type="button" onClick={reset}>{machine.reset}</button>
        <span className="quiet">اكتب <kbd dir="ltr">{kind === 'ios' ? '?' : 'help'}</kbd> لعرض الأوامر المتاحة</span>
      </div>
      <Checks tests={tests} passed={passed} />
      {exercise && hints > 0 && (
        <ol className="hints">{exercise.hints.slice(0, hints).map((hint, i) => <li key={i}><Markdown text={hint} /></li>)}</ol>
      )}
      {exercise && showSolution && <Solution code={exercise.solution} lang="text" />}
    </section>
  );
}
