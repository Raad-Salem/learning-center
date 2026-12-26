import { runLocalChecks } from './local-check.ts';
import type { Engine } from './types.ts';

export const xml: Engine = async ({ code, check }) => {
  const doc = new DOMParser().parseFromString(code.trim(), 'application/xml');
  const problem = doc.querySelector('parsererror');
  if (problem) {
    const text = (problem.querySelector('div') ?? problem).textContent ?? '';
    const line = /line (\d+)/i.exec(text)?.[1];
    return {
      error: { message: `المستند غير سليم البنية (not well-formed): ${text.trim().replace(/^error on line \d+ at column \d+:\s*/i, '')}`, line: line ? Number(line) : undefined },
      tests: [],
    };
  }
  const xpath = (expression: string) => {
    const found = doc.evaluate(expression, doc, (prefix) => doc.documentElement.lookupNamespaceURI(prefix), XPathResult.ANY_TYPE);
    if (found.resultType === XPathResult.NUMBER_TYPE) return found.numberValue;
    if (found.resultType === XPathResult.STRING_TYPE) return found.stringValue;
    if (found.resultType === XPathResult.BOOLEAN_TYPE) return found.booleanValue;
    const nodes: string[] = [];
    for (let node = found.iterateNext(); node; node = found.iterateNext()) nodes.push(node.textContent?.trim() ?? '');
    return nodes;
  };
  return {
    tests: runLocalChecks(check, {
      doc,
      source: code,
      xpath,
      $: (selector: string) => doc.querySelector(selector),
      $$: (selector: string) => [...doc.querySelectorAll(selector)],
    }),
  };
};
