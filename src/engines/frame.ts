import harness from './harness.js?raw';
import { LOOP_GUARD } from './loops.ts';
import type { RunRequest, RunResult } from './types.ts';

const TIME_LIMIT = 8000;

// Helpers every page check can use on top of the shared harness.
const PAGE_HELPERS = `
Object.assign(globalThis.__lc, {
  $: (selector) => document.querySelector(selector),
  $$: (selector) => [...document.querySelectorAll(selector)],
  css: (target, property) => {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) throw new Error('لم نجد العنصر ' + target);
    return getComputedStyle(element).getPropertyValue(property);
  },
  text: (target) => {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) throw new Error('لم نجد العنصر ' + target);
    return element.textContent.replace(/\\s+/g, ' ').trim();
  },
  click: (target) => globalThis.__lc.act(() => {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) throw new Error('لم نجد العنصر ' + target);
    element.click();
  }),
  type: (target, value) => globalThis.__lc.act(() => {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) throw new Error('لم نجد العنصر ' + target);
    const proto = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement : element instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }),
  act: async (run) => { await (globalThis.__lcAct ? globalThis.__lcAct(async () => { await run(); }) : run()); await new Promise((done) => setTimeout(done, 0)); },
});
`;

export const CHECK_SCOPE = 'const { test, equal, wait, logs, source, $, $$, css, text, click, type, act } = globalThis.__lc;';

export const inlineScript = (code: string) => `<script>${code.replaceAll('</script', '<\\/script')}</script>`;

/** The setup every sandboxed page needs before the learner's code. */
export function frameHead(token: string, source: string): string {
  return inlineScript(`
globalThis.__lcPost = (message) => parent.postMessage({ ...message, token: ${JSON.stringify(token)} }, '*');
${LOOP_GUARD}
${harness}
${PAGE_HELPERS}
globalThis.__lc.source = ${JSON.stringify(source)};
// The browser can load an isolated frame first and lay it out a moment later. Until then every element measures 0.
// A hidden tab is never laid out, so do not wait forever.
globalThis.__lcSized = () => new Promise((done) => {
  const giveUp = Date.now() + 3000;
  const look = () => document.documentElement.getBoundingClientRect().width > 0 || Date.now() > giveUp ? done() : setTimeout(look, 10);
  look();
});
globalThis.__lcFail = (error, line) => globalThis.__lcPost({ type: 'done', error: { message: globalThis.__lcDescribe(error), line }, tests: [] });
addEventListener('error', (event) => { if (event.message) globalThis.__lcPost({ type: 'log', level: 'error', text: event.message }); });
addEventListener('unhandledrejection', (event) => globalThis.__lcPost({ type: 'log', level: 'error', text: globalThis.__lcDescribe(event.reason) }));
// Links and forms would otherwise navigate the preview away from the exercise.
addEventListener('click', (event) => { const link = event.target.closest?.('a[href]'); if (link && !link.getAttribute('href').startsWith('#')) event.preventDefault(); });
addEventListener('submit', (event) => event.preventDefault());
`);
}

const running = new WeakMap<HTMLElement, () => void>();

/** Draws a page in an isolated iframe and waits for it to report back. */
export function runInFrame(request: RunRequest, build: (token: string) => string): Promise<RunResult> {
  const token = crypto.randomUUID();
  const frame = document.createElement('iframe');
  frame.title = 'معاينة النتيجة';
  // No allow-same-origin: learner code cannot reach this site's storage or page.
  frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
  frame.srcdoc = build(token);

  const host = request.host ?? document.body;
  if (request.host) {
    running.get(request.host)?.();
    request.host.replaceChildren(frame);
  } else {
    frame.style.cssText = 'position:fixed;inset-inline-start:-3000px;width:900px;height:700px';
    host.append(frame);
  }

  return new Promise((resolve) => {
    let finished = false;
    const finish = (result: RunResult) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (!request.host) stop();
      resolve(result);
    };
    const stop = () => {
      removeEventListener('message', listen);
      frame.remove();
      finish({ tests: [] });
    };
    const listen = ({ data, source }: MessageEvent) => {
      if (source !== frame.contentWindow || data?.token !== token) return;
      // Logs keep arriving after the first render, for example from click handlers.
      if (data.type === 'log') request.onLog?.({ level: data.level, text: data.text });
      if (data.type === 'done') finish({ error: data.error, tests: data.tests });
    };
    const timer = setTimeout(() => {
      finish({ error: { message: 'الصفحة لم تستجب خلال 8 ثوانٍ. راجع الحلقات في الكود، فقد تكون إحداها لا نهائية.' }, tests: [] });
      frame.remove();
    }, TIME_LIMIT);
    addEventListener('message', listen);
    if (request.host) running.set(request.host, stop);
  });
}
