import{t}from"./esm-cwLJZIe4.js";import{t as e}from"./harness-C37iJJ0h.js";var n=6e3,r=`
globalThis.__lcPost = (message) => postMessage(message);
${e}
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

const fail = (error) => {
  const match = /<anonymous>:(\\d+):\\d+/.exec(error?.stack ?? '');
  postMessage({ type: 'done', error: { message: __lcDescribe(error), line: match ? match[1] - 2 : undefined }, tests: [] });
};
self.addEventListener('unhandledrejection', (event) => { event.preventDefault(); fail(event.reason); });
self.addEventListener('error', (event) => { event.preventDefault(); fail(event.error ?? new Error(event.message)); });

self.onmessage = async ({ data }) => {
  // A stuck loop can never answer this, and code that is merely waiting always can.
  if (data === 'ping') return postMessage({ type: 'pong' });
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
`,i=``;function a(t,e=t.code){return i||=URL.createObjectURL(new Blob([r],{type:`text/javascript`})),new Promise(r=>{let a=new Worker(i),o=!1,s=t=>{clearTimeout(c),a.terminate(),r(t)},c=setTimeout(()=>{if(o&&!t.check)return t.onLog?.({level:`info`,text:`أوقفنا البرنامج بعد ${n/1e3} ثوانٍ لأنه ما زال يعمل.`}),s({tests:[]});a.postMessage(`ping`),c=setTimeout(()=>s({error:{message:`الكود لم يتوقف خلال 6 ثوانٍ. راجع شرط توقف الحلقة، فقد تكون حلقة لا نهائية.`},tests:[]}),1e3)},n);a.onmessage=({data:e})=>{e.type===`log`?t.onLog?.({level:e.level,text:e.text}):e.type===`ran`?o=!0:e.type===`pong`?(clearTimeout(c),c=setTimeout(()=>s({error:{message:`الكود ما زال ينتظر ردًا لم يصل. تأكد من الإنترنت، ومن أن كل Promise تنتهي.`},tests:[]}),9e3)):s({error:e.error,tests:e.tests})},a.onerror=t=>s({error:{message:t.message},tests:[]}),a.postMessage({code:e,source:t.code,setup:t.setup,check:t.check})})}var o=async e=>{let n=function(e){try{t(`async () => {
${e}
}`,{transforms:[],disableESTransforms:!0})}catch(t){let e=/\((\d+):\d+\)$/.exec(t.message);return{message:`SyntaxError: ${t.message.replace(/^Error transforming.*?: /,``).replace(/\s*\(\d+:\d+\)$/,``)}`,line:e?Math.max(1,Number(e[1])-1):void 0}}}(e.code);return n?{error:n,tests:[]}:a(e)};export{o as javascript,a as t};