import { useEffect, useState } from 'react';
import type { Exercise } from '../content/types.ts';
import { engines } from '../engines/index.ts';
import type { LogLine, RunResult } from '../engines/types.ts';
import { loadLesson, tracks } from '../lib/catalog.ts';
import { sets } from '../lib/challenges.ts';
import { browserKnows, lintPage } from '../lib/lint.ts';

interface Report {
  key: string;
  problem?: string;
}

const outcome = (r: RunResult) =>
  r.error ? `سطر ${r.error.line ?? '؟'}: ${r.error.message}` : r.tests.filter((t) => !t.ok).map((t) => `${t.name}: ${t.message ?? 'false'}`).join(' | ');
const passed = (r: RunResult) => !r.error && r.tests.length > 0 && r.tests.every((t) => t.ok);

const everything = [...tracks, { id: 'challenges', lessons: sets }];
/** Our own pages must not trigger the advice we give learners. */
const advice = (engineId: Exercise['engine'], code: string) => (engineId === 'html' ? lintPage(code, browserKnows).map((n) => `ملاحظة على سطر ${n.line}: ${n.text}`).join(' | ') : '');

/** Every reference solution must pass its own checks, and no starter may pass before the learner writes anything. */
async function verify(exercise: Exercise): Promise<string | undefined> {
  const engine = await engines[exercise.engine].load();
  const base = { setup: exercise.setup, check: exercise.check, solution: exercise.solution };
  const good = await engine({ ...base, code: exercise.solution });
  if (!passed(good)) return `الحل لا ينجح: ${outcome(good) || 'لا توجد شروط'}`;
  const start = await engine({ ...base, code: exercise.starter });
  if (passed(start)) return 'كود البداية ينجح قبل أي تعديل';
  return advice(exercise.engine, exercise.solution) || undefined;
}

async function verifyLive(engineId: Exercise['engine'], code: string): Promise<string | undefined> {
  const errors: string[] = [];
  const engine = await engines[engineId].load();
  const result = await engine({ code, setup: engineId === 'ios' ? code : '', check: '', solution: '', onLog: (l: LogLine) => { if (l.level === 'error' && engineId !== 'js' && engineId !== 'ios') errors.push(l.text); } });
  if (result.error) return `المثال يفشل: ${outcome(result)}`;
  if (errors.length) return `المثال يطبع خطأ: ${errors[0]}`;
  return advice(engineId, code) || undefined;
}

/** The answer we show for "what does this print?" has to be what the code really prints. */
async function verifyPredict(engineId: Exercise['engine'], code: string, answer: string): Promise<string | undefined> {
  const lines: string[] = [];
  const result = await (await engines[engineId].load())({ code, setup: '', check: '', solution: '', onLog: (l) => lines.push(l.text) });
  if (result.error) return `كود السؤال يفشل: ${result.error.message}`;
  if (lines.join('\n').trim() !== answer.trim()) return `المخرجات الحقيقية: ${JSON.stringify(lines.join('\n'))}`;
}

/** Development only. scripts/verify-content.mjs opens this page and reads window.__verify. */
export function Verify() {
  const [reports, setReports] = useState<Report[]>([]);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    let live = true;
    const query = new URLSearchParams(location.search);
    const only = query.get('tracks')?.split(',');
    // "2/3" checks every third lesson starting from the second, so pages can share one track.
    const [part, parts] = (query.get('part') ?? '1/1').split('/').map(Number) as [number, number];
    const jobs: (() => Promise<Report>)[] = [];
    void (async () => {
      const all: Report[] = [];
      for (const track of everything.filter((t) => !only || only.includes(t.id))) {
        for (const meta of track.lessons.filter((_, i) => i % parts === part - 1)) {
          const lesson = await loadLesson(track.id, meta.id);
          lesson.blocks.forEach((block, i) => {
            if (block.type === 'exercise') jobs.push(async () => ({ key: `${track.id}/${lesson.id}#${block.id}`, problem: await verify(block) }));
            if (block.type === 'predict' && (block.lang === 'js' || block.lang === 'python' || block.lang === 'bash')) {
              jobs.push(async () => ({ key: `${track.id}/${lesson.id}#${block.id}`, problem: await verifyPredict(block.lang === 'bash' ? 'shell' : (block.lang as 'js' | 'python'), block.code, block.answer) }));
            }
            if (block.type === 'live') jobs.push(async () => ({ key: `${track.id}/${lesson.id}~live-${i}`, problem: await verifyLive(block.engine, block.code) }));
          });
        }
      }
      // A few at a time: enough to be quick without starving the engines' time limits.
      await Promise.all(Array.from({ length: 4 }, async () => {
        for (let job = jobs.shift(); job && live; job = jobs.shift()) {
          const report = await job().catch((error: Error) => ({ key: '؟', problem: error.message }));
          all.push(report);
          (window as unknown as { __progress: Report[] }).__progress = all;
          setReports([...all]);
        }
      }));
      if (!live) return;
      (window as unknown as { __verify: Report[] }).__verify = all;
      setFinished(true);
    })();
    return () => { live = false; };
  }, []);
  const bad = reports.filter((r) => r.problem);
  return (
    <main className="track">
      <h1>فحص المحتوى</h1>
      <p role="status">{finished ? 'انتهى الفحص' : 'نفحص'}: {reports.length} مثالًا وتمرينًا، منها {bad.length} بمشكلة.</p>
      <ul>{bad.map((r) => <li key={r.key}><code dir="ltr">{r.key}</code> {r.problem}</li>)}</ul>
    </main>
  );
}
