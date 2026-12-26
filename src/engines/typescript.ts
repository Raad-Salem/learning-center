import { runInWorker } from './javascript.ts';
import type { Engine, TestResult } from './types.ts';

interface Compiled {
  errors: { message: string; line: number }[];
  js: string;
  probes: boolean[];
}

let compiler: Worker | undefined;
let queue: Promise<unknown> = Promise.resolve();

function compile(code: string, probes: string[]): Promise<Compiled> {
  const job = queue.then(
    () =>
      new Promise<Compiled>((resolve, reject) => {
        compiler ??= new Worker(new URL('./ts.worker.ts', import.meta.url), { type: 'module' });
        compiler.onmessage = ({ data }) => resolve(data);
        compiler.onerror = (event) => reject(new Error(event.message || 'تعذّر تحميل مترجم TypeScript.'));
        compiler.postMessage({ code, probes });
      }),
  );
  queue = job.catch(() => {});
  return job;
}

/**
 * Checks may hold type probes next to normal tests:
 *   //+ name :: code that must compile
 *   //- name :: code the compiler must reject
 */
export const typescript: Engine = async (request) => {
  if (!compiler) request.onStatus?.('نحمّل مترجم TypeScript لأول مرة…');
  const probes = [...request.check.matchAll(/^\/\/([+-]) (.+?) :: (.+)$/gm)].map((m) => ({
    accept: m[1] === '+',
    name: m[2]!,
    code: m[3]!,
  }));
  const { errors, js, probes: accepted } = await compile(request.code, probes.map((p) => p.code));
  const [first] = errors;
  if (first) {
    for (const error of errors.slice(1)) request.onLog?.({ level: 'error', text: `سطر ${error.line}: ${error.message}` });
    return { error: first, tests: [] };
  }
  const typeTests: TestResult[] = probes.map((probe, i) => ({
    name: probe.name,
    ok: accepted[i] === probe.accept,
    message: probe.accept ? `المترجم يرفض هذا السطر: ${probe.code}` : `المترجم يقبل هذا السطر وكان يجب أن يرفضه: ${probe.code}`,
  }));
  const result = await runInWorker(request, js.replace(/^export (default )?/gm, ''));
  return { ...result, tests: result.error ? [] : [...typeTests, ...result.tests] };
};
