import type { TestResult } from './types.ts';

/** Runs checks written in our own lesson files against data the learner produced, never learner code. */
export function runLocalChecks(check: string, scope: Record<string, unknown>): TestResult[] {
  const results: TestResult[] = [];
  const test = (name: string, run: () => unknown) => {
    try {
      const value = run();
      results.push({ name, ok: value === true, message: typeof value === 'string' ? value : undefined });
    } catch (error) {
      results.push({ name, ok: false, message: (error as Error).message });
    }
  };
  const equal = (actual: unknown, expected: unknown) =>
    JSON.stringify(actual) === JSON.stringify(expected) || `المتوقَّع ${JSON.stringify(expected)} والنتيجة ${JSON.stringify(actual)}`;
  const names = ['test', 'equal', ...Object.keys(scope)];
  new Function(...names, check)(test, equal, ...Object.values(scope));
  return results;
}
