import { describe, expect, it } from 'vitest';
import { guardLoops, guardPage, LOOP_GUARD } from './loops.ts';

const run = (code: string) => new Function(`${LOOP_GUARD}\nconst out = [];\n${guardLoops(code)}\nreturn out;`)() as unknown[];

describe('guardLoops', () => {
  it.each([
    'while (true) {}',
    'while (true);',
    'let i = 0; while (i < 5) out.length = 0;',
    'for (;;) { }',
    'do { } while (true)',
    'do out.length = 0; while (true)',
    'for (;;) for (let i = 0; i < 3; i++) out[0] = i;',
    'for (;;) { try { throw 1 } catch { } }',
    'while (true) // forever\n  out.length = 0;',
  ])('stops %s', (code) => {
    expect(() => run(code)).toThrow('الحلقة لم تتوقف');
  });

  it('changes nothing for loops that end', () => {
    expect(run('for (let i = 0; i < 3; i++) if (i) out.push(i); else out.push("zero")')).toEqual(['zero', 1, 2]);
    expect(run('let n = 3; do n--; while (n > 0); out.push(n)')).toEqual([0]);
    expect(run('for (const a of [1, 2]) for (const b of [3, 4]) out.push(a * b); out.push("end")')).toEqual([3, 4, 6, 8, 'end']);
    expect(run('outer: for (const a of [1, 2]) { for (;;) { out.push(a); continue outer } }')).toEqual([1, 2]);
  });

  it('keeps every line where it was, and leaves broken code alone', () => {
    const code = 'let i = 0;\nwhile (i < 2)\n  i++;\nout.push(i)';
    expect(guardLoops(code).split('\n')).toHaveLength(4);
    expect(guardLoops('while (true) {')).toBe('while (true) {');
  });

  it('reaches the scripts of a page, but not data or files', () => {
    expect(guardPage('<p>while (true) {}</p><script>while (true) {}</script>')).toBe('<p>while (true) {}</p><script>while (true) {__lcTurn();}</script>');
    const data = '<script type="application/ld+json">{"a": 1}</script><script src="a.js"></script>';
    expect(guardPage(data)).toBe(data);
  });
});
