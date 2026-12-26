import { CHECK_SCOPE, frameHead, inlineScript, runInFrame } from './frame.ts';
import { guardPage } from './loops.ts';
import type { Engine } from './types.ts';

export const html: Engine = (request) =>
  runInFrame(request, (token) => {
    const head = frameHead(token, request.code) + (request.setup ? inlineScript(request.setup) : '');
    const tail = inlineScript(`
addEventListener('DOMContentLoaded', async () => {
  try {
    // Remote images can be slow or blocked. Give them a moment, then check the page without them.
    await Promise.race([new Promise((done) => addEventListener('load', done)), new Promise((done) => setTimeout(done, 2000))]);
    await globalThis.__lcSized();
    ${request.check ? `{ ${CHECK_SCOPE}\n${request.check}\n}` : ''}
    globalThis.__lcPost({ type: 'done', tests: await globalThis.__lcRunTests() });
  } catch (error) { globalThis.__lcFail(error); }
});`);
    // The helpers go after the doctype, or the page would render in quirks mode.
    const doctype = /^\s*<!doctype[^>]*>/i.exec(request.code)?.[0] ?? '<!doctype html>';
    const page = guardPage(request.code).replace(/^\s*<!doctype[^>]*>/i, '');
    // A bare snippet gets a page around it, so Arabic text reads the right way in the preview.
    const shell = /<html[\s>]/i.test(page) ? '' : '<html lang="ar" dir="rtl"><style>:where(body){font-family:system-ui,sans-serif;line-height:1.6}</style>';
    return `${doctype}${shell}${head}${page}${tail}`;
  });
