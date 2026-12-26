import { describe, expect, it } from 'vitest';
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
});
