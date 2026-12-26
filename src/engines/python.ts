import type { Engine, RunResult } from './types.ts';

const TIME_LIMIT = 8000;
// About 10 MB the first time, so allow for a slow connection.
const DOWNLOAD_LIMIT = 120_000;
const NOT_LOADED = 'تعذّر تحميل Python. تأكد من اتصال الإنترنت ثم أعد المحاولة.';
let worker: Worker | undefined;
let queue: Promise<unknown> = Promise.resolve();

export const python: Engine = (request) => {
  const job = queue.then(
    () =>
      new Promise<RunResult>((resolve) => {
        if (!worker) request.onStatus?.('نحمّل Python داخل المتصفح لأول مرة، وهذا يحتاج إنترنت وبضع ثوانٍ…');
        const current = (worker ??= new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' }));
        let timer: ReturnType<typeof setTimeout> | undefined;
        const finish = (result: RunResult) => {
          clearTimeout(timer);
          resolve(result);
        };
        const kill = (message: string) => {
          current.terminate();
          worker = undefined;
          finish({ error: { message }, tests: [] });
        };
        current.onmessage = ({ data }) => {
          if (data.type === 'log') request.onLog?.({ level: data.level, text: data.text });
          else if (data.type === 'step') request.onStep?.(data.step);
          else if (data.type === 'ready') {
            // The clock restarts once Python is loaded, so a slow download is not mistaken for a stuck loop.
            clearTimeout(timer);
            timer = setTimeout(() => kill('الكود لم يتوقف خلال 8 ثوانٍ. راجع شرط توقف الحلقة.'), TIME_LIMIT);
          } else if (data.type === 'failed') kill(NOT_LOADED);
          else finish({ error: data.error, tests: data.tests });
        };
        current.onerror = (event) => kill(event.message || NOT_LOADED);
        timer = setTimeout(() => kill(NOT_LOADED), DOWNLOAD_LIMIT);
        current.postMessage({ code: request.code, check: request.check, setup: request.setup, typed: request.typed ?? [], watch: !!request.onStep });
      }),
  );
  queue = job;
  return job;
};
