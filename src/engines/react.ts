import { transform } from 'sucrase';
import { CHECK_SCOPE, frameHead, inlineScript, runInFrame } from './frame.ts';
import { guardLoops } from './loops.ts';
import type { Engine, RunRequest, RunResult } from './types.ts';

async function run(request: RunRequest, runtime: string, native: boolean): Promise<RunResult> {
  let compiled: string;
  try {
    compiled = transform(request.code, {
      transforms: ['typescript', 'jsx', 'imports'],
      jsxRuntime: 'classic',
      production: true,
      filePath: 'App.tsx',
    }).code;
  } catch (error) {
    const message = (error as Error).message;
    const line = /\((\d+):\d+\)$/.exec(message)?.[1];
    return {
      error: { message: message.replace(/^Error transforming App\.tsx: /, 'SyntaxError: '), line: line ? Number(line) : undefined },
      tests: [],
    };
  }

  const styles = native
    ? 'html,body,#root{height:100%;margin:0}#root{display:flex;flex-direction:column}'
    : 'body{font-family:system-ui,sans-serif;margin:16px;line-height:1.6}button,input,select{font:inherit}';

  return runInFrame(
    request,
    (token) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${styles}</style>
${frameHead(token, request.code)}${inlineScript(runtime)}</head><body><div id="root"></div>${inlineScript(`
(async () => {
  try {
    // Components read the window size as they start, for example with useWindowDimensions.
    await __lcSized();
    ${request.setup}
    const module = { exports: {} };
    const require = (name) => {
      if (name in __lcModules) return __lcModules[name];
      throw new Error('المكتبة "' + name + '" غير متوفرة هنا. المتوفر: ' + Object.keys(__lcModules).join(', '));
    };
    new Function('module', 'exports', 'require', 'React', ${JSON.stringify(guardLoops(compiled))})(module, module.exports, require, __lcModules.react);
    const App = module.exports.default;
    if (typeof App !== 'function') throw new Error('أضف export default قبل المكوّن الرئيسي حتى نعرضه.');
    let crash;
    await __lcMount(document.getElementById('root'), App).catch((error) => { crash = error; });
    if (crash) throw crash;
    const { exports } = module;
    ${request.check ? `{ ${CHECK_SCOPE}\n${request.check}\n}` : ''}
    const tests = await __lcRunTests();
    // From here on the learner is clicking around, not a test.
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    __lcPost({ type: 'done', tests });
  } catch (error) { __lcFail(error); }
})();`)}</body></html>`,
  );
}

export const react: Engine = async (request) => run(request, (await import('virtual:sandbox/react')).default, false);
export const native: Engine = async (request) => run(request, (await import('virtual:sandbox/native')).default, true);
