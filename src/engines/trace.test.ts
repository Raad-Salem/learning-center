import { describe, expect, it } from 'vitest';
import { tell } from '../lib/steps.ts';
import { instrument } from './trace.ts';
import type { Step } from './types.ts';

async function watch(code: string) {
  const steps: Step[] = [];
  const printed: string[] = [];
  const lcStep = (line: number, place: string, read: () => [string, () => unknown][]) => {
    const vars: Step['vars'] = [];
    for (const [name, get] of read()) {
      try {
        const value = get();
        if (typeof value !== 'function') vars.push([name, JSON.stringify(value) ?? 'undefined']);
      } catch {
        // Not declared yet.
      }
    }
    steps.push({ line, place, vars, logs: printed.length });
  };
  const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (...args: unknown[]) => Promise<void>;
  await new AsyncFunction('__lcStep', 'console', instrument(code))(lcStep, { log: (...args: unknown[]) => printed.push(args.join(' ')) });
  return { printed, story: tell(steps, code, printed) };
}

describe('watching JavaScript run', () => {
  it('tells what each line changed', async () => {
    const { story } = await watch("let total = 5\ntotal = total + 1\nconsole.log('sum', total)");
    expect(story.map((m) => [m.line, m.said.join(' ')])).toEqual([
      [1, '`total` صار موجودًا، وقيمته `5`.'],
      [2, '`total` تغيّر من `5` إلى `6`.'],
      [3, 'طبع `sum 6`.'],
    ]);
  });

  it('comes back to a loop line and shows the counter moving', async () => {
    const { story, printed } = await watch('for (let i = 0; i < 2; i++) {\n  console.log(i);\n}\nlet end = 1;');
    expect(printed).toEqual(['0', '1']);
    expect(story.map((m) => m.line)).toEqual([1, 2, 1, 2, 1, 4]);
    expect(story[2]!.said).toEqual(['`i` تغيّر من `0` إلى `1`.']);
  });

  it('enters a function and returns from it', async () => {
    const { story } = await watch('function add(a, b) {\n  const sum = a + b;\n  return sum;\n}\nconst r = add(2, 3);\nconsole.log(r);');
    expect(story.map((m) => m.said[0])).toEqual(['دخلنا الدالة `add`، ومعها `a` = `2` و`b` = `3`.', '`sum` صار موجودًا، وقيمته `5`.', 'انتهت الدالة `add` ورجعنا إلى البرنامج الرئيسي.', 'طبع `5`.']);
    expect(story[2]!.said[1]).toBe('`r` صار موجودًا، وقيمته `5`.');
  });

  it('keeps programs working the same', async () => {
    const programs = [
      'if (1 > 2) console.log("a"); else if (2 > 1) console.log("b"); else console.log("c")',
      'let n = 3\nwhile (n > 0) n--\nconsole.log(n)',
      'let n = 0\ndo { n++ } while (n < 4)\nconsole.log(n)',
      'for (const x of [1, 2, 3]) { if (x === 2) continue; console.log(x) }',
      'for (const k in { a: 1 }) console.log(k)',
      'const f = (x) => x * 2, g = function (y) { return f(y) + 1 }\nconsole.log([1, 2].map((v) => { const w = g(v); return w }).join())',
      'class A { #x = 1; constructor(y) { this.y = y } get x() { return this.#x } static make() { return new A(4) } }\nconst a = A.make()\nconsole.log(a.x + a.y)',
      'switch (2) {\n  case 1: console.log("one"); break;\n  case 2: {\n    const t = "two"; console.log(t); break;\n  }\n  default: console.log("none")\n}',
      'try { JSON.parse("{") } catch (e) { console.log(e.name) } finally { console.log("done") }',
      'const { a, ...rest } = { a: 1, b: 2 }; const [x = 5, , z] = [undefined, 1, 2]\nconsole.log(a, Object.keys(rest).join(), x, z)',
      'const wait = (ms) => new Promise((done) => setTimeout(done, ms))\nawait wait(1)\nconsole.log("later")',
      'outer: for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) { if (j === 1) continue outer; if (i === 2) break outer; console.log(i, j) } }',
      'const o = { say() { return "hi" }, n: 1 }\n;[1].forEach((x) => { console.log(o.say(), x + o.n) })',
      'function fact(n) {\n  if (n < 2) return 1\n  return n * fact(n - 1)\n}\nconsole.log(fact(5))',
    ];
    for (const code of programs) {
      const plain: string[] = [];
      const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (...args: unknown[]) => Promise<void>;
      await new AsyncFunction('console', code)({ log: (...args: unknown[]) => plain.push(args.join(' ')) });
      expect([code, (await watch(code)).printed]).toEqual([code, plain]);
    }
  });
});
