import{i,n,o,r,t}from"./frame-DdaDMdTU.js";var a=a=>i(a,i=>{let e=n(i,a.code)+(a.setup?r(a.setup):``),s=r(`
addEventListener('DOMContentLoaded', async () => {
  try {
    // Remote images can be slow or blocked. Give them a moment, then check the page without them.
    await Promise.race([new Promise((done) => addEventListener('load', done)), new Promise((done) => setTimeout(done, 2000))]);
    await globalThis.__lcSized();
    ${a.check?`{ ${t}
${a.check}
}`:``}
    globalThis.__lcPost({ type: 'done', tests: await globalThis.__lcRunTests() });
  } catch (error) { globalThis.__lcFail(error); }
});`),c=/^\s*<!doctype[^>]*>/i.exec(a.code)?.[0]??`<!doctype html>`,l=o(a.code).replace(/^\s*<!doctype[^>]*>/i,``);return`${c}${/<html[\s>]/i.test(l)?``:`<html lang="ar" dir="rtl"><style>:where(body){font-family:system-ui,sans-serif;line-height:1.6}</style>`}${e}${l}${s}`});export{a as html};