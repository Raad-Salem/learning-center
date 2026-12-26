import{i,n,r,t}from"./frame-CHRz5SYI.js";var e=e=>i(e,i=>{let a=n(i,e.code)+(e.setup?r(e.setup):``),o=r(`
addEventListener('DOMContentLoaded', async () => {
  try {
    // Remote images can be slow or blocked. Give them a moment, then check the page without them.
    await Promise.race([new Promise((done) => addEventListener('load', done)), new Promise((done) => setTimeout(done, 2000))]);
    await globalThis.__lcSized();
    ${e.check?`{ ${t}
${e.check}
}`:``}
    globalThis.__lcPost({ type: 'done', tests: await globalThis.__lcRunTests() });
  } catch (error) { globalThis.__lcFail(error); }
});`),s=/^\s*<!doctype[^>]*>/i.exec(e.code)?.[0]??`<!doctype html>`,c=e.code.replace(/^\s*<!doctype[^>]*>/i,``);return`${s}${/<html[\s>]/i.test(c)?``:`<html lang="ar" dir="rtl"><style>:where(body){font-family:system-ui,sans-serif;line-height:1.6}</style>`}${a}${c}${o}`});export{e as html};