import{t}from"./esm-cwLJZIe4.js";import{i,n,r,t as e}from"./frame-CHRz5SYI.js";import{h as a}from"./index-X7nFPJ1k.js";async function o(a,o,s){let c;try{c=t(a.code,{transforms:[`typescript`,`jsx`,`imports`],jsxRuntime:`classic`,production:!0,filePath:`App.tsx`}).code}catch(t){let i=t.message,n=/\((\d+):\d+\)$/.exec(i)?.[1];return{error:{message:i.replace(/^Error transforming App\.tsx: /,`SyntaxError: `),line:n?Number(n):void 0},tests:[]}}let l=s?`html,body,#root{height:100%;margin:0}#root{display:flex;flex-direction:column}`:`body{font-family:system-ui,sans-serif;margin:16px;line-height:1.6}button,input,select{font:inherit}`;return i(a,t=>`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${l}</style>
${n(t,a.code)}${r(o)}</head><body><div id="root"></div>${r(`
(async () => {
  try {
    // Components read the window size as they start, for example with useWindowDimensions.
    await __lcSized();
    ${a.setup}
    const module = { exports: {} };
    const require = (name) => {
      if (name in __lcModules) return __lcModules[name];
      throw new Error('المكتبة "' + name + '" غير متوفرة هنا. المتوفر: ' + Object.keys(__lcModules).join(', '));
    };
    new Function('module', 'exports', 'require', 'React', ${JSON.stringify(c)})(module, module.exports, require, __lcModules.react);
    const App = module.exports.default;
    if (typeof App !== 'function') throw new Error('أضف export default قبل المكوّن الرئيسي حتى نعرضه.');
    let crash;
    await __lcMount(document.getElementById('root'), App).catch((error) => { crash = error; });
    if (crash) throw crash;
    const { exports } = module;
    ${a.check?`{ ${e}
${a.check}
}`:``}
    const tests = await __lcRunTests();
    // From here on the learner is clicking around, not a test.
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    __lcPost({ type: 'done', tests });
  } catch (error) { __lcFail(error); }
})();`)}</body></html>`)}var s=async t=>o(t,(await a(async()=>{let{default:t}=await import(`./react-CFmC6vH4.js`);return{default:t}},[],import.meta.url)).default,!1),c=async t=>o(t,(await a(async()=>{let{default:t}=await import(`./native-C_t40CTk.js`);return{default:t}},[],import.meta.url)).default,!0);export{c as native,s as react};