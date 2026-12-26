import{t}from"./esm-nZteSjaP.js";import{a,i,n,r,t as e}from"./frame-DdaDMdTU.js";import{h as o}from"./index-CTTNIVGm.js";async function s(o,s,c){let l;try{l=t(o.code,{transforms:[`typescript`,`jsx`,`imports`],jsxRuntime:`classic`,production:!0,filePath:`App.tsx`}).code}catch(t){let a=t.message,i=/\((\d+):\d+\)$/.exec(a)?.[1];return{error:{message:a.replace(/^Error transforming App\.tsx: /,`SyntaxError: `),line:i?Number(i):void 0},tests:[]}}let u=c?`html,body,#root{height:100%;margin:0}#root{display:flex;flex-direction:column}`:`body{font-family:system-ui,sans-serif;margin:16px;line-height:1.6}button,input,select{font:inherit}`;return i(o,t=>`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${u}</style>
${n(t,o.code)}${r(s)}</head><body><div id="root"></div>${r(`
(async () => {
  try {
    // Components read the window size as they start, for example with useWindowDimensions.
    await __lcSized();
    ${o.setup}
    const module = { exports: {} };
    const require = (name) => {
      if (name in __lcModules) return __lcModules[name];
      throw new Error('المكتبة "' + name + '" غير متوفرة هنا. المتوفر: ' + Object.keys(__lcModules).join(', '));
    };
    new Function('module', 'exports', 'require', 'React', ${JSON.stringify(a(l))})(module, module.exports, require, __lcModules.react);
    const App = module.exports.default;
    if (typeof App !== 'function') throw new Error('أضف export default قبل المكوّن الرئيسي حتى نعرضه.');
    let crash;
    await __lcMount(document.getElementById('root'), App).catch((error) => { crash = error; });
    if (crash) throw crash;
    const { exports } = module;
    ${o.check?`{ ${e}
${o.check}
}`:``}
    const tests = await __lcRunTests();
    // From here on the learner is clicking around, not a test.
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    __lcPost({ type: 'done', tests });
  } catch (error) { __lcFail(error); }
})();`)}</body></html>`)}var c=async t=>s(t,(await o(async()=>{let{default:t}=await import(`./react-CFmC6vH4.js`);return{default:t}},[],import.meta.url)).default,!1),l=async t=>s(t,(await o(async()=>{let{default:t}=await import(`./native-C_t40CTk.js`);return{default:t}},[],import.meta.url)).default,!0);export{l as native,c as react};