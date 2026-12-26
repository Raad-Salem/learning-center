import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Editor } from '../components/Editor.tsx';
import { Markdown } from '../components/Markdown.tsx';
import { Terminal } from '../components/Terminal.tsx';
import { Output, StepButton, Typed, useAutoPreview, useRunner } from '../components/Workbench.tsx';
import { progress } from '../lib/progress.ts';
import { type Bench, benches, type Example } from './lab-examples.ts';

function download(name: string, text: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Examples({ bench, example, onPick }: { bench: Bench; example: Example | undefined; onPick: (example: Example) => void }) {
  return (
    <div className="lab-examples">
      <label>
        <span>ابدأ من مثال</span>
        <select value={example?.name ?? ''} onChange={(event) => onPick(bench.examples.find((e) => e.name === event.target.value)!)}>
          {!example && <option value="">الكود الذي كتبته</option>}
          {bench.examples.map((e) => <option key={e.name}>{e.name}</option>)}
        </select>
      </label>
      {example && <p><strong>جرّب: </strong><Markdown inline text={example.idea} /></p>}
    </div>
  );
}

function CodeBench({ bench }: { bench: Bench }) {
  const key = `lab#${bench.engine}`;
  const [code, setCode] = useState(() => progress.savedCode(key) ?? bench.examples[0]!.code);
  const [picked, setPicked] = useState(() => bench.examples.find((e) => e.code === code));
  const runner = useRunner({ engine: bench.engine, starter: '', solution: '', check: '', setup: '' }, code);
  const run = () => void runner.run(false);
  useAutoPreview(runner.info.visual, code, run);
  const change = (value: string) => {
    setCode(value);
    progress.saveCode(key, value);
  };
  return (
    <section className="workbench lab-bench" aria-label={`محرر ${bench.name}`}>
      <Examples bench={bench} example={picked} onPick={(example) => { setPicked(example); change(example.code); }} />
      <div className="panes">
        <Editor lang={runner.info.lang} value={code} label={`محرر ${bench.name}`} errorAt={runner.result?.error?.line} onChange={change} onSubmit={run} />
        <Output runner={runner} />
      </div>
      <Typed runner={runner} />
      <div className="actions">
        <button type="button" className="primary" disabled={runner.busy} onClick={run}>شغّل الكود</button>
        <StepButton runner={runner} />
        <button type="button" disabled={!code.trim()} onClick={() => download(bench.file, code)}>نزّل الملف</button>
        <span className="quiet">كودك يُحفظ في هذا المتصفح تلقائيًا. و<kbd dir="ltr">Ctrl + Enter</kbd> يشغّله.</span>
      </div>
    </section>
  );
}

function ShellBench({ bench }: { bench: Bench }) {
  const [picked, setPicked] = useState(bench.examples[0]!);
  return (
    <div className="lab-shell">
      <Examples bench={bench} example={picked} onPick={setPicked} />
      <Terminal key={picked.name} kind="shell" setup={picked.code} />
    </div>
  );
}

export function Lab() {
  const { engine } = useParams();
  const navigate = useNavigate();
  const bench = benches.find((b) => b.engine === engine) ?? benches[0]!;
  return (
    <main className="track lab">
      <title>المختبر - مركز التعلّم</title>
      <h1>المختبر</h1>
      <p className="lead">اكتب أي كود وشغّله. لا علامات هنا ولا إجابة خاطئة، فجرّب براحتك.</p>
      <p className="quiet safe">الكود يعمل معزولًا داخل متصفحك: لا يصل إلى ملفات جهازك ولا إلى حساباتك. وإن علق أو تعطّل، نوقفه وتبدأ من جديد.</p>
      <fieldset className="choices">
        <legend>ماذا تريد أن تجرّب؟</legend>
        {benches.map((b) => (
          <label key={b.engine}><input type="radio" name="bench" checked={b === bench} onChange={() => void navigate(`/lab/${b.engine}`, { replace: true })} /><span>{b.name}</span></label>
        ))}
      </fieldset>
      <p>{bench.about}</p>
      {bench.engine === 'sql' && <p className="quiet">الجداول الجاهزة: <code dir="ltr">customers</code> العملاء، <code dir="ltr">products</code> المنتجات، <code dir="ltr">orders</code> الطلبات، <code dir="ltr">order_items</code> محتوى كل طلب.</p>}
      {bench.engine === 'shell' ? <ShellBench bench={bench} /> : <CodeBench key={bench.engine} bench={bench} />}
      <p>تريد مهمة محددة، ومن يفحص حلك؟ <Link to="/challenges">افتح التحديات</Link>.</p>
    </main>
  );
}
