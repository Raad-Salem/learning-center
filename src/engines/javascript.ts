import { transform } from 'sucrase';
import harness from './harness.js?raw';
import type { Engine, RunRequest, RunResult, TestResult } from './types.ts';

const TIME_LIMIT = 6000;
/** Code that is only waiting, for example on a slow network, gets longer than code that is stuck. */
const WAIT_LIMIT = 15000;

// The learner's code and its checks share one function scope, so checks can read
// top-level const and let. The checks sit in a block so their helpers never clash
// with names the learner picked.
const WORKER = `
globalThis.__lcPost = (message) => postMessage(message);
${harness}
const AsyncFunction = (async () => {}).constructor;
const pending = new Set();
let settled = () => {};
const track = (name, clear) => {
  const original = globalThis[name];
  globalThis[name] = (fn, ms, ...args) => {
    const id = original((...a) => {
      if (name === 'setTimeout') pending.delete(id);
      try { fn(...a); } finally { if (!pending.size) settled(); }
    }, ms, ...args);
    pending.add(id);
    return id;
  };
  const stop = globalThis[clear];
  globalThis[clear] = (id) => { stop(id); pending.delete(id); if (!pending.size) setTimeout0(() => settled()); };
};
const setTimeout0 = globalThis.setTimeout.bind(globalThis);
track('setTimeout', 'clearTimeout');
track('setInterval', 'clearInterval');

// The page cannot pause a worker to ask, so the answers are written down before the run.
let typed = [];
globalThis.prompt = (question = '') => {
  if (!typed.length) throw new Error('الكود سأل المستخدم سؤالًا، ولا يوجد جواب له في خانة «ماذا سيكتب المستخدم؟».');
  const answer = typed.shift();
  __lcPost({ type: 'log', level: 'info', text: question + ' ' + answer });
  return answer;
};
globalThis.alert = (text) => console.log(text);

const fail = (error) => {
  const match = /<anonymous>:(\\d+):\\d+/.exec(error?.stack ?? '');
  postMessage({ type: 'done', error: { message: __lcDescribe(error), line: match ? match[1] - 2 : undefined }, tests: [] });
};
self.addEventListener('unhandledrejection', (event) => { event.preventDefault(); fail(event.reason); });
self.addEventListener('error', (event) => { event.preventDefault(); fail(event.error ?? new Error(event.message)); });

self.onmessage = async ({ data }) => {
  // A stuck loop can never answer this, and code that is merely waiting always can.
  if (data === 'ping') return postMessage({ type: 'pong' });
  typed = [...(data.typed ?? [])];
  try {
    if (data.setup) await new AsyncFunction(data.setup)();
    globalThis.__lc.source = data.source;
    const check = data.check ? '\\n;{ const { test, equal, wait, logs, source } = globalThis.__lc;\\n' + data.check + '\\n}' : '';
    await new AsyncFunction(data.code + check)();
    postMessage({ type: 'ran' });
    const tests = await __lcRunTests();
    if (!data.check && pending.size) await new Promise((done) => { settled = () => { if (!pending.size) done(); }; });
    postMessage({ type: 'done', tests });
  } catch (error) {
    fail(error);
  }
};
`;

let workerUrl = '';

/** Finds the line of a syntax error, which the browser itself does not report. */
function syntaxError(code: string): RunResult['error'] {
  try {
    transform(`async () => {\n${code}\n}`, { transforms: [], disableESTransforms: true });
    return undefined;
  } catch (error) {
    const match = /\((\d+):\d+\)$/.exec((error as Error).message);
    return {
      message: `SyntaxError: ${(error as Error).message.replace(/^Error transforming.*?: /, '').replace(/\s*\(\d+:\d+\)$/, '')}`,
      // A missing bracket is only noticed after the last line, so point at the last line instead.
      line: match ? Math.min(code.trimEnd().split('\n').length, Math.max(1, Number(match[1]) - 1)) : undefined,
    };
  }
}

export function runInWorker(request: RunRequest, code = request.code): Promise<RunResult> {
  workerUrl ||= URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }));
  return new Promise((resolve) => {
    const worker = new Worker(workerUrl);
    let ran = false;
    const finish = (result: RunResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    let timer = setTimeout(() => {
      if (ran && !request.check) {
        request.onLog?.({ level: 'info', text: `أوقفنا البرنامج بعد ${TIME_LIMIT / 1000} ثوانٍ لأنه ما زال يعمل.` });
        return finish({ tests: [] });
      }
      worker.postMessage('ping');
      timer = setTimeout(
        () => finish({ error: { message: 'الكود لم يتوقف خلال 6 ثوانٍ. راجع شرط توقف الحلقة، فقد تكون حلقة لا نهائية.' }, tests: [] }),
        1000,
      );
    }, TIME_LIMIT);
    worker.onmessage = ({ data }) => {
      if (data.type === 'log') request.onLog?.({ level: data.level, text: data.text });
      else if (data.type === 'ran') ran = true;
      else if (data.type === 'pong') {
        clearTimeout(timer);
        timer = setTimeout(
          () => finish({ error: { message: 'الكود ما زال ينتظر ردًا لم يصل. تأكد من الإنترنت، ومن أن كل Promise تنتهي.' }, tests: [] }),
          WAIT_LIMIT - TIME_LIMIT,
        );
      }
      else finish({ error: data.error, tests: data.tests as TestResult[] });
    };
    worker.onerror = (event) => finish({ error: { message: event.message }, tests: [] });
    worker.postMessage({ code, source: request.code, setup: request.setup, check: request.check, typed: request.typed });
  });
}

export const javascript: Engine = async (request) => {
  const error = syntaxError(request.code);
  return error ? { error, tests: [] } : runInWorker(request);
};
