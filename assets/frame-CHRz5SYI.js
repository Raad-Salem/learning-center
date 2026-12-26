import{t}from"./harness-C37iJJ0h.js";var e=8e3,n=`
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
`,r=`const { test, equal, wait, logs, source, $, $$, css, text, click, type, act } = globalThis.__lc;`,i=t=>`<script>${t.replaceAll(`<\/script`,`<\\/script`)}<\/script>`;function a(e,r){return i(`
globalThis.__lcPost = (message) => parent.postMessage({ ...message, token: ${JSON.stringify(e)} }, '*');
${t}
${n}
globalThis.__lc.source = ${JSON.stringify(r)};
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
`)}var o=new WeakMap;function s(t,n){let r=crypto.randomUUID(),i=document.createElement(`iframe`);i.title=`معاينة النتيجة`,i.setAttribute(`sandbox`,`allow-scripts allow-forms allow-modals`),i.srcdoc=n(r);let a=t.host??document.body;return t.host?(o.get(t.host)?.(),t.host.replaceChildren(i)):(i.style.cssText=`position:fixed;inset-inline-start:-3000px;width:900px;height:700px`,a.append(i)),new Promise(n=>{let a=!1,s=e=>{a||(a=!0,clearTimeout(u),t.host||c(),n(e))},c=()=>{removeEventListener(`message`,l),i.remove(),s({tests:[]})},l=({data:e,source:n})=>{n===i.contentWindow&&e?.token===r&&(e.type===`log`&&t.onLog?.({level:e.level,text:e.text}),e.type===`done`&&s({error:e.error,tests:e.tests}))},u=setTimeout(()=>{s({error:{message:`الصفحة لم تستجب خلال 8 ثوانٍ. راجع الحلقات في الكود، فقد تكون إحداها لا نهائية.`},tests:[]}),i.remove()},e);addEventListener(`message`,l),t.host&&o.set(t.host,c)})}export{s as i,a as n,i as r,r as t};