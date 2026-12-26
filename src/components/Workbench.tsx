import { useEffect, useRef, useState } from 'react';
import type { EngineId, Exercise } from '../content/types.ts';
import { engines } from '../engines/index.ts';
import type { LogLine, ResultTable, RunResult, Step } from '../engines/types.ts';
import { explain } from '../lib/explain.ts';
import { browserKnows, lintPage, type Note } from '../lib/lint.ts';
import { progress, useProgress } from '../lib/progress.ts';
import { Editor } from './Editor.tsx';
import { Markdown } from './Markdown.tsx';
import { Stepper } from './Stepper.tsx';

type Source = Pick<Exercise, 'engine' | 'starter' | 'solution' | 'check' | 'setup'>;

const steppable = (engine: EngineId) => engine === 'js' || engine === 'python';

/** Runs code for one exercise or example and keeps its latest output. */
export function useRunner(source: Source, code: string) {
  const { engine: engineId, setup, check, solution } = source;
  const info = engines[engineId];
  const preview = useRef<HTMLDivElement>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [result, setResult] = useState<RunResult>();
  const [status, setStatus] = useState<string>();
  const [busy, setBusy] = useState(false);
  /** Pages only: mistakes the browser skipped without saying anything. */
  const [notes, setNotes] = useState<Note[]>([]);
  const [film, setFilm] = useState<{ steps: Step[]; code: string; printed: string[] }>();
  const [typed, setTyped] = useState('');
  const asks = steppable(engineId) && /\b(input|prompt)\s*\(/.test(code);
  const turn = useRef(0);

  const run = async (checking: boolean, watching = false): Promise<RunResult> => {
    const mine = ++turn.current;
    const current = () => mine === turn.current;
    const steps: Step[] = [];
    const printed: string[] = [];
    setLogs([]);
    setFilm(undefined);
    setBusy(true);
    try {
      const engine = await info.load();
      const outcome = await engine({
        code,
        setup,
        check: checking ? check : '',
        solution: checking ? solution : '',
        host: preview.current ?? undefined,
        typed: asks ? typed.split('\n').slice(0, typed ? undefined : 0) : [],
        onStep: watching ? (step) => steps.push(step) : undefined,
        onLog: (line) => {
          printed.push(line.text);
          if (current()) setLogs((all) => (all.length < 500 ? [...all, line] : all));
        },
        onStatus: (message) => current() && setStatus(message),
      });
      if (current()) {
        setResult(outcome);
        if (engineId === 'html') setNotes(lintPage(code, browserKnows));
        if (steps.length) setFilm({ steps, code, printed });
      }
      return outcome;
    } catch (error) {
      const failed: RunResult = { error: { message: `تعذّر تشغيل الكود: ${(error as Error).message}` }, tests: [] };
      if (current()) setResult(failed);
      return failed;
    } finally {
      if (current()) {
        setBusy(false);
        setStatus(undefined);
      }
    }
  };

  return { engineId, code, info, preview, logs, result, status, busy, notes, film, asks, typed, setTyped, run };
}

export function Table({ table }: { table: ResultTable }) {
  return (
    <div className="table result-table" dir="ltr" tabIndex={0}>
      <table>
        <thead>
          <tr>{table.columns.map((name, i) => <th key={i}>{name}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => <td key={j} dir="auto" className={cell === 'NULL' ? 'null' : undefined}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {table.rows.length === 0 && <p className="quiet" dir="rtl">الاستعلام صحيح، لكنه لم يجد أي صف.</p>}
    </div>
  );
}

export type Runner = ReturnType<typeof useRunner>;

export function Explained({ engine, message, code }: { engine: EngineId; message: string; code?: string }) {
  const text = explain(engine, message, code);
  return text ? <div className="explained"><strong>بالعربي: </strong><Markdown inline text={text} /></div> : null;
}

/** Shown when the code asks the user something. A run cannot stop and wait, so the answers are written first. */
export function Typed({ runner }: { runner: Runner }) {
  if (!runner.asks) return null;
  return (
    <label className="typed">
      <span>ماذا سيكتب المستخدم؟ <small>سطر لكل سؤال</small></span>
      <textarea dir="auto" rows={2} value={runner.typed} onChange={(event) => runner.setTyped(event.target.value)} />
    </label>
  );
}

export function StepButton({ runner, onClick }: { runner: Runner; onClick?: () => void }) {
  if (!steppable(runner.engineId)) return null;
  return <button type="button" disabled={runner.busy} onClick={() => { onClick?.(); void runner.run(false, true); }}>شاهده خطوة خطوة</button>;
}

export function Output({ runner }: { runner: Runner }) {
  const { engineId, code, info, preview, logs, result, status, notes, film } = runner;
  const failure = result?.error?.message ?? logs.findLast((line) => line.level === 'error')?.text;
  const nothing = !logs.length && !result?.error && !result?.tables?.length;
  return (
    <div className="output">
      {info.visual && <div className="preview" ref={preview} />}
      {status && <p className="quiet" role="status">{status}</p>}
      {result?.error && (
        <p className="run-error" role="alert">
          {result.error.line ? <strong>سطر {result.error.line}: </strong> : null}
          <bdi>{result.error.message}</bdi>
        </p>
      )}
      {failure && <Explained engine={engineId} message={failure} code={code} />}
      {notes.length > 0 && (
        <div className="explained">
          <strong>المتصفح لم يشتكِ، لكن راجع:</strong>
          <ul>{notes.map((note) => <li key={note.line + note.text}>سطر {note.line}: <Markdown inline text={note.text} /></li>)}</ul>
        </div>
      )}
      {film && <Stepper film={film} lang={info.lang} />}
      {logs.length > 0 && !film && (
        <div className="console" dir="ltr" role="log" aria-label="مخرجات الكود">
          {logs.map((line, i) => <pre key={i} className={line.level} dir="auto">{line.text || ' '}</pre>)}
        </div>
      )}
      {result?.tables?.map((table, i) => <Table key={i} table={table} />)}
      {!info.visual && nothing && !status && <p className="quiet">{film ? null : result ? 'اشتغل الكود بدون أي مخرجات.' : 'شغّل الكود لترى النتيجة هنا.'}</p>}
    </div>
  );
}

/** Redraws visual output shortly after the learner stops typing. Returns a way to cancel a redraw that is still waiting. */
export function useAutoPreview(active: boolean, code: string, run: () => void) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!active) return;
    timer.current = setTimeout(() => latest.current(), first.current ? 0 : 600);
    first.current = false;
    return () => clearTimeout(timer.current);
  }, [active, code]);
  return () => clearTimeout(timer.current);
}

export function LiveExample({ engine, code: original, setup }: { engine: Exercise['engine']; code: string; setup: string }) {
  const [code, setCode] = useState(original);
  const runner = useRunner({ engine, starter: original, solution: '', check: '', setup }, code);
  useAutoPreview(runner.info.visual, code, () => void runner.run(false));
  return (
    <figure className="workbench">
      <div className="panes">
        <Editor lang={runner.info.lang} value={code} label={`مثال ${runner.info.label} قابل للتعديل`} errorAt={runner.result?.error?.line} onChange={setCode} onSubmit={() => void runner.run(false)} />
        <Output runner={runner} />
      </div>
      <Typed runner={runner} />
      <div className="actions">
        <button type="button" className="primary" disabled={runner.busy} onClick={() => void runner.run(false)}>شغّل المثال</button>
        <StepButton runner={runner} />
        {code !== original && <button type="button" onClick={() => setCode(original)}>أعد المثال الأصلي</button>}
        <span className="quiet">عدّل الكود وجرّب</span>
      </div>
    </figure>
  );
}

export function ExerciseBlock({ exercise, activity }: { exercise: Exercise; activity: string }) {
  const [code, setCode] = useState(() => progress.savedCode(activity) ?? exercise.starter);
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [checked, setChecked] = useState(false);
  const solved = useProgress().solved[activity];
  const runner = useRunner(exercise, code);
  const tests = checked ? (runner.result?.tests ?? []) : [];
  const passed = tests.length > 0 && tests.every((t) => t.ok);

  const change = (value: string) => {
    setCode(value);
    setChecked(false);
    progress.saveCode(activity, value);
  };
  const plainRun = () => {
    setChecked(false);
    void runner.run(false);
  };
  const check = async () => {
    // Drawing again right after a check would wipe the result the learner is reading.
    cancelPreview();
    const result = await runner.run(true);
    setChecked(true);
    if (!result.error && result.tests.length > 0 && result.tests.every((t) => t.ok)) progress.solve(activity);
  };
  const cancelPreview = useAutoPreview(runner.info.visual, code, plainRun);

  return (
    <section className="workbench exercise" aria-label={`تمرين: ${exercise.title}`}>
      <header>
        <h3>{exercise.title}</h3>
        {solved && <span className="solved">تم الحل</span>}
      </header>
      <Markdown text={exercise.body} />
      <div className="panes">
        <Editor lang={runner.info.lang} value={code} label={`محرر ${exercise.title}`} errorAt={runner.result?.error?.line} onChange={change} onSubmit={() => void check()} />
        <Output runner={runner} />
      </div>
      <Typed runner={runner} />
      <div className="actions">
        <button type="button" className="primary" disabled={runner.busy} onClick={() => void check()}>تحقّق من الحل</button>
        {!runner.info.visual && <button type="button" disabled={runner.busy} onClick={plainRun}>شغّل فقط</button>}
        <StepButton runner={runner} onClick={() => setChecked(false)} />
        {hints < exercise.hints.length && (
          <button type="button" onClick={() => setHints(hints + 1)}>{hints ? 'تلميح آخر' : 'أعطني تلميحًا'}</button>
        )}
        <button type="button" onClick={() => setShowSolution(!showSolution)}>{showSolution ? 'أخفِ الحل' : 'اعرض الحل'}</button>
        {code !== exercise.starter && (
          <button type="button" onClick={() => { change(exercise.starter); progress.clearCode(activity); }}>ابدأ من جديد</button>
        )}
      </div>
      <Checks tests={tests} passed={passed} />
      {hints > 0 && (
        <ol className="hints">
          {exercise.hints.slice(0, hints).map((hint, i) => <li key={i}><Markdown text={hint} /></li>)}
        </ol>
      )}
      {showSolution && <Solution code={exercise.solution} lang={runner.info.lang} />}
    </section>
  );
}

export function Checks({ tests, passed }: { tests: RunResult['tests']; passed: boolean }) {
  if (!tests.length) return null;
  return (
    <div className={passed ? 'checks passed' : 'checks'} role="status">
      <p>{passed ? 'ممتاز، كل الشروط تحققت.' : `تحقق ${tests.filter((t) => t.ok).length} من ${tests.length}. راجع الشروط الناقصة:`}</p>
      <ul>
        {tests.map((test, i) => (
          <li key={i} className={test.ok ? 'ok' : 'no'}>
            <span className="visually-hidden">{test.ok ? 'تحقق: ' : 'لم يتحقق: '}</span>
            <Markdown inline text={test.name} />
            {!test.ok && test.message && <small><bdi>{test.message}</bdi></small>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Solution({ code, lang }: { code: string; lang: string }) {
  return (
    <div className="solution">
      <p className="quiet">حل واحد من عدة حلول صحيحة. الأفضل أن تفهمه ثم تكتبه بنفسك.</p>
      <Markdown text={`\`\`\`\`${lang}\n${code}\n\`\`\`\``} />
    </div>
  );
}
