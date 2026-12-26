// Runs every lesson's examples, solutions, starters and predicted outputs through the real engines in Chrome.
// Usage: npm run verify:content            every track
//        npm run verify:content -- html,challenges  only these
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const LIMIT = 60_000; // per page
const PAGES = 4;
const LESSONS_PER_PAGE = 8;
const CACHE = 'node_modules/.cache/verify-content';

const wanted = process.argv[2]?.split(',');
const tracks = [...JSON.parse(readFileSync('content/tracks.json', 'utf8')).map((t) => t.id), 'challenges'].filter((id) => !wanted || wanted.includes(id));

const server = await createServer({ server: { port: 0 }, logLevel: 'silent' });
await server.listen();
const { port } = server.httpServer.address();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' });
// Python and the sample API come from the internet. Keeping a copy makes later runs quick,
// and stops a slow connection from looking like a broken lesson.
mkdirSync(CACHE, { recursive: true });
const cached = (context) => context.route((url) => ['cdn.jsdelivr.net', 'jsonplaceholder.typicode.com'].includes(url.hostname), async (route) => {
  const file = `${CACHE}/${createHash('sha256').update(route.request().url()).digest('hex')}`;
  if (!existsSync(file)) {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    writeFileSync(file, await response.body());
    writeFileSync(`${file}.json`, JSON.stringify({ 'content-type': response.headers()['content-type'], 'access-control-allow-origin': '*' }));
  }
  return route.fulfill({ body: readFileSync(file), headers: JSON.parse(readFileSync(`${file}.json`, 'utf8')) });
});

async function verify({ track, part, parts }) {
  const started = Date.now();
  // Each page gets its own window. Chrome does not lay out hidden tabs, and CSS checks measure real sizes.
  const context = await browser.newContext();
  await cached(context);
  const page = await context.newPage();
  // A broken page never finishes, so stop on its first error instead of waiting it out.
  const crashed = new Promise((_, reject) => page.on('pageerror', reject));
  crashed.catch(() => {});
  let reports = [];
  let failure;
  try {
    await page.goto(`http://localhost:${port}/?tracks=${track}&part=${part}/${parts}#/dev/verify`);
    await Promise.race([page.waitForFunction(() => window.__verify, undefined, { timeout: LIMIT, polling: 200 }), crashed]);
    reports = await page.evaluate(() => window.__verify);
  } catch (error) {
    failure = error.message.split('\n')[0];
    reports = await page.evaluate(() => window.__progress ?? []).catch(() => []);
  }
  await context.close();
  const bad = reports.filter((r) => r.problem);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const name = parts > 1 ? `${track} ${part}/${parts}` : track;
  console.log(`${bad.length || failure ? '✗' : '✓'} ${name}: ${reports.length - bad.length}/${reports.length} work (${seconds}s)`);
  for (const { key, problem } of bad) console.log(`    ${key}\n      ${problem}`);
  if (failure) console.log(`    stopped after ${reports.length} (last: ${reports.at(-1)?.key ?? 'none'}): ${failure}`);
  total += reports.length;
  return !bad.length && !failure;
}

let ok = true;
let total = 0;
try {
  const queue = tracks.flatMap((track) => {
    const lessons = readdirSync(`content/${track}`).filter((f) => f.endsWith('.md')).length;
    const parts = Math.max(1, Math.ceil(lessons / LESSONS_PER_PAGE));
    return Array.from({ length: parts }, (_, i) => ({ track, part: i + 1, parts }));
  });
  await Promise.all(Array.from({ length: PAGES }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) ok = (await verify(job)) && ok;
  }));
  console.log(`${total} checks, ${ok ? 'all passed' : 'some failed'}.`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(ok ? 0 : 1);
