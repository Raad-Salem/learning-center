import{t as e}from"./esm-nZteSjaP.js";import{t}from"./harness-CYzzBZ88.js";import{d as n}from"./Markdown-C28d8cQx.js";var r=[`ForStatement`,`WhileStatement`,`DoStatement`],i=[`FunctionDeclaration`,`FunctionExpression`,`ArrowFunction`,`MethodDeclaration`],a=[`Script`,`Block`,`SwitchBody`,`CatchClause`,...r,...i],o=e=>{let t=[];for(let n=e.firstChild;n;n=n.nextSibling)t.push(n);return t},s=e=>/Statement$/.test(e.name)||e.name===`VariableDeclaration`||e.name===`Block`,c=6e3,l=`
globalThis.__lcPost = (message) => postMessage(message);
${t}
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

let steps = 0;
let printed = 0;
const report = globalThis.__lcPost;
globalThis.__lcPost = (message) => { if (message.type === 'log') printed++; report(message); };
globalThis.__lcStep = (line, place, read) => {
  if (++steps > 300) return;
  const vars = [];
  for (const [name, get] of read()) {
    try {
      const value = get();
      if (typeof value !== 'function') vars.push([name, __lc.inspect(value, 1).slice(0, 200)]);
    } catch {
      // Declared further down, so it does not exist yet.
    }
  }
  report({ type: 'step', step: { line, place, vars, logs: printed } });
};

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
`,u=``;function d(e,t=e.code){return u||=URL.createObjectURL(new Blob([l],{type:`text/javascript`})),new Promise(n=>{let r=new Worker(u),i=!1,a=0,o=e=>{clearTimeout(s),r.terminate(),n(e)},s=setTimeout(()=>{if(i&&!e.check)return e.onLog?.({level:`info`,text:`أوقفنا البرنامج بعد ${c/1e3} ثوانٍ لأنه ما زال يعمل.`}),o({tests:[]});r.postMessage(`ping`),s=setTimeout(()=>o({error:{message:`الكود لم يتوقف خلال 6 ثوانٍ. راجع شرط توقف الحلقة، فقد تكون حلقة لا نهائية.`},tests:[]}),1e3)},c);r.onmessage=({data:t})=>{t.type===`log`?e.onLog?.({level:t.level,text:t.text}):t.type===`step`?(e.onStep?.(t.step),++a===300&&o({tests:[]})):t.type===`ran`?i=!0:t.type===`pong`?(clearTimeout(s),s=setTimeout(()=>o({error:{message:`الكود ما زال ينتظر ردًا لم يصل. تأكد من الإنترنت، ومن أن كل Promise تنتهي.`},tests:[]}),9e3)):o({error:t.error,tests:t.tests})},r.onerror=e=>o({error:{message:e.message},tests:[]}),r.postMessage({code:t,source:e.code,setup:e.setup,check:e.check,typed:e.typed})})}var f=async t=>{let c=function(t){try{e(`async () => {
${t}
}`,{transforms:[],disableESTransforms:!0})}catch(e){let n=/\((\d+):\d+\)$/.exec(e.message);return{message:`SyntaxError: ${e.message.replace(/^Error transforming.*?: /,``).replace(/\s*\(\d+:\d+\)$/,``)}`,line:n?Math.min(t.trimEnd().split(`
`).length,Math.max(1,Number(n[1])-1)):void 0}}}(t.code);return c?{error:c,tests:[]}:d(t,t.onStep?function(e){let t=[],c=t=>e.slice(t.from,t.to),l=t=>e.slice(0,t).split(`
`).length,u=(e,t,n)=>`__lcStep(${e}, ${JSON.stringify(t)}, () => [${n.map(e=>`[${JSON.stringify(e)}, () => ${e}]`).join(`, `)}]);`,d=e=>{let t=[],n=e=>{for(let r of o(e))r.name===`VariableDefinition`&&!/^(Function|Class)/.test(e.name)?t.push(c(r)):!a.includes(r.name)&&!/^Class/.test(r.name)&&n(r)};return n(e),t},f=e=>{let t=e.getChild(`VariableDefinition`)??e.getChild(`PropertyDefinition`);if(t)return c(t);let n=e.parent?.name===`VariableDeclaration`?e.prevSibling?.prevSibling:void 0;return n?.name===`VariableDefinition`?c(n):`دالة بلا اسم`},p=(e,n,c)=>{let m=a.includes(e.name)?[...new Set([...d(e),...n])]:n,h=i.includes(e.name)?f(e):c,g=[`Script`,`Block`,`SwitchBody`].includes(e.name);for(let n of o(e)){let i=!g&&(r.includes(e.name)||e.name===`IfStatement`)&&s(n)&&n.name!==`Block`;(g||i)&&s(n)&&n.name!==`Block`&&n.name!==`LabeledStatement`&&t.push({at:n.from,text:`${i?`{`:``}${u(l(n.from),h,m)}`}),p(n,m,h);let a=r.includes(e.name)?`;${u(l(e.from),h,m)}`:``;i?t.push({at:n.to,text:`${a}}`}):a&&n.name===`Block`&&t.push({at:n.to-1,text:a})}},m=n.parser.parse(e).topNode;p(m,[],``);let h=``,g=0;for(let n of t.map((e,t)=>({...e,i:t})).sort((e,t)=>e.at-t.at||e.i-t.i))h+=e.slice(g,n.at)+n.text,g=n.at;return`${h+e.slice(g)}
;${u(0,``,d(m))}`}(t.code):t.code)};export{f as javascript,d as t};