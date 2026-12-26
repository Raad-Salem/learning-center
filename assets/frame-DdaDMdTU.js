import{t as e}from"./harness-CYzzBZ88.js";import{d as t}from"./Markdown-C28d8cQx.js";var n=/Comment$/;function r(e){let r=[],i=!1;if(t.parser.parse(e).iterate({enter(e){if(e.type.isError&&(i=!0),!/^(For|While|Do)Statement$/.test(e.name))return;let t=e.name===`DoStatement`?e.node.firstChild?.nextSibling:e.node.lastChild;for(;t&&n.test(t.name);)t=e.name===`DoStatement`?t.nextSibling:t.prevSibling;t&&(t.name===`Block`?r.push({at:t.from+1,text:`__lcTurn();`}):r.push({at:t.from,text:`{__lcTurn();`},{at:t.to,text:`}`}))}}),i)return e;r.sort((e,t)=>e.at-t.at||Number(t.text===`}`)-Number(e.text===`}`));let a=``,o=0;for(let t of r)a+=e.slice(o,t.at)+t.text,o=t.at;return a+e.slice(o)}var i=e=>e.replace(/(<script\b([^>]*)>)([\s\S]*?)(?=<\/script)/gi,(e,t,n,i)=>/\bsrc\s*=/i.test(n)||/\btype\s*=\s*["']?(?!module|text\/javascript|application\/javascript)\w/i.test(n)?e:t+r(i)),a=`
{
  const later = globalThis.setTimeout.bind(globalThis);
  let since, rounds;
  globalThis.__lcTurn = () => {
    if (since === undefined) {
      since = performance.now();
      rounds = 0;
      later(() => { since = undefined; }, 0);
    } else if (++rounds > 1000 && performance.now() - since > 1000) throw new Error('الحلقة لم تتوقف. راجع شرط توقفها.');
  };
}`,o=8e3,s=`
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
`,c=`const { test, equal, wait, logs, source, $, $$, css, text, click, type, act } = globalThis.__lc;`,l=e=>`<script>${e.replaceAll(`<\/script`,`<\\/script`)}<\/script>`;function u(t,n){return l(`
globalThis.__lcPost = (message) => parent.postMessage({ ...message, token: ${JSON.stringify(t)} }, '*');
${a}
${e}
${s}
globalThis.__lc.source = ${JSON.stringify(n)};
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
`)}var d=new WeakMap;function f(e,t){let n=crypto.randomUUID(),r=document.createElement(`iframe`);r.title=`معاينة النتيجة`,r.setAttribute(`sandbox`,`allow-scripts allow-forms allow-modals`),r.srcdoc=t(n);let i=e.host??document.body;return e.host?(d.get(e.host)?.(),e.host.replaceChildren(r)):(r.style.cssText=`position:fixed;inset-inline-start:-3000px;width:900px;height:700px`,i.append(r)),new Promise(t=>{let i=!1,a=n=>{i||(i=!0,clearTimeout(l),e.host||s(),t(n))},s=()=>{removeEventListener(`message`,c),r.remove(),a({tests:[]})},c=({data:t,source:i})=>{i===r.contentWindow&&t?.token===n&&(t.type===`log`&&e.onLog?.({level:t.level,text:t.text}),t.type===`done`&&a({error:t.error,tests:t.tests}))},l=setTimeout(()=>{a({error:{message:`الصفحة لم تستجب خلال 8 ثوانٍ. راجع الحلقات في الكود، فقد تكون إحداها لا نهائية.`},tests:[]}),r.remove()},o);addEventListener(`message`,c),e.host&&d.set(e.host,s)})}export{r as a,f as i,u as n,i as o,l as r,c as t};