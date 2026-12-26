// Java has no in-browser engine, so its lessons are checked against the local JDK:
// predict blocks must print their answer, and every filled or ordered snippet must compile.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { parseLesson } from '../src/content/parse.ts';

const run = promisify(execFile);
const IMPORTS = 'import java.util.*;\nimport java.util.stream.*;\n';
// Names a snippet takes for granted because the lesson text introduces them.
const CONTEXT = `
  record User(String name) {}
  static List<String> names = List.of("Sami");
  static List<Integer> grades = List.of(80, 90);
`;
const wrap = (code) => {
  if (/static void main/.test(code)) return IMPORTS + code;
  if (/^\s*static /.test(code)) return `${IMPORTS}public class Main {${code}\npublic static void main(String[] a) {}}`;
  return `${IMPORTS}public class Main {${/^\s*(class|interface|record) (User|Shape)/.test(code) ? '' : CONTEXT}\npublic static void main(String[] args) {\n${code}\n}}`;
};

const jobs = [];
for (const file of readdirSync('content/java')) {
  const lesson = parseLesson(readFileSync(`content/java/${file}`, 'utf8'), 'java', file);
  for (const block of lesson.blocks) {
    const name = `${file}#${block.id}`;
    if (block.lang !== 'java' || /@(RestController|GetMapping)|\[\[RestController/.test(block.code ?? '')) continue;
    if (block.type === 'predict') jobs.push({ name, code: block.code, answer: block.answer });
    if (block.type === 'fill') jobs.push({ name, code: block.code.replace(/\[\[(.+?)\]\]/g, (_, a) => a.split('|')[0]) });
    if (block.type === 'order') jobs.push({ name, code: block.lines.join('\n') });
  }
}

const dir = mkdtempSync(join(tmpdir(), 'verify-java-'));
let failed = 0;
const total = jobs.length;
const work = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const path = join(dir, `${job.name.replace(/\W/g, '_')}.java`);
    writeFileSync(path, wrap(job.code));
    try {
      const { stdout } = await run('java', [path], { timeout: 30_000 });
      const printed = stdout.replaceAll('\r', '').trim();
      if (job.answer !== undefined && printed !== job.answer.trim()) throw new Error(`prints ${JSON.stringify(printed)}`);
    } catch (error) {
      failed++;
      console.log(`✗ ${job.name}\n    ${(error.stderr || error.message).split('\n').slice(0, 4).join('\n    ')}`);
    }
  }
};
await Promise.all(Array.from({ length: 4 }, work));
rmSync(dir, { recursive: true, force: true });
console.log(`java: ${total - failed} of ${total} snippets are correct.`);
process.exit(failed || !total ? 1 : 0);
