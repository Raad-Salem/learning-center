import { describe, expect, it } from 'vitest';
import { ShellSession } from '../engines/shell/session.ts';
import { explain, nearest } from './explain.ts';

describe('explain', () => {
  it('suggests the name the learner probably meant', () => {
    expect(explain('js', 'ReferenceError: consol is not defined', 'consol.log(1)')).toContain('`console`');
    expect(explain('js', 'ReferenceError: totl is not defined', 'let total = 1; console.log(totl)')).toContain('`total`');
    expect(explain('js', 'TypeError: console.lgo is not a function')).toContain('`log`');
    expect(explain('python', "NameError: name 'pritn' is not defined", 'pritn(1)')).toContain('`print`');
    expect(explain('python', "NameError: name 'true' is not defined", 'x = true')).toContain('`True`');
  });

  it('does not guess when nothing is close', () => {
    expect(nearest('salary', ['x', 'name', 'log'])).toBeUndefined();
    expect(explain('js', 'ReferenceError: مرحبا is not defined', 'console.log(مرحبا)')).toContain('اقتباس');
  });

  it('spots curly quotes pasted from a chat', () => {
    expect(explain('js', 'SyntaxError: Invalid or unexpected token', 'console.log(“hi”)')).toContain('مائلة');
  });

  it('leaves unknown messages alone', () => {
    expect(explain('js', 'Error: رسالة كتبها المتعلم')).toBeUndefined();
    expect(explain('xml', 'anything')).toBeUndefined();
  });

  it('explains every way the practice terminal says no', () => {
    const lines = ['lss', 'cd nowhere', 'cat nothing', 'mkdir d', 'mkdir d', 'cat d', 'rm d', 'cp d e', 'mv d', 'touch f', 'cd f', 'rmdir f', 'touch d/x', 'rmdir d', 'echo "open', 'git status', 'cd d', 'git init', 'git comit', 'git log', 'git commit -m x', 'git add nope', 'git push', 'git add .', 'git commit', 'git commit -m one', 'git commit -m two', 'git push', 'git remote add origin https://github.com/you/a.git', 'git push', 'git switch nope', 'git merge nope', 'git clone https://github.com/you/none.git'];
    const session = new ShellSession();
    const silent = lines.filter((line) => {
      const output = session.execute(line);
      return session.failed && !explain('shell', output);
    });
    expect(silent).toEqual([]);
  });
});
