import { cssLanguage } from '@codemirror/lang-css';
import { htmlLanguage } from '@codemirror/lang-html';
import { javaLanguage } from '@codemirror/lang-java';
import { javascriptLanguage, tsxLanguage, typescriptLanguage } from '@codemirror/lang-javascript';
import { jsonLanguage } from '@codemirror/lang-json';
import { pythonLanguage } from '@codemirror/lang-python';
import { PostgreSQL } from '@codemirror/lang-sql';
import { xmlLanguage } from '@codemirror/lang-xml';
import type { Language } from '@codemirror/language';
import { classHighlighter, highlightTree } from '@lezer/highlight';

export const languages: Record<string, Language> = {
  html: htmlLanguage,
  css: cssLanguage,
  js: javascriptLanguage,
  jsx: tsxLanguage,
  ts: typescriptLanguage,
  tsx: tsxLanguage,
  react: tsxLanguage,
  native: tsxLanguage,
  python: pythonLanguage,
  java: javaLanguage,
  sql: PostgreSQL.language,
  xml: xmlLanguage,
  json: jsonLanguage,
};

export const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function highlight(code: string, lang: string): string {
  const language = languages[lang];
  if (!language) return escapeHtml(code);
  let html = '';
  let at = 0;
  highlightTree(language.parser.parse(code), classHighlighter, (from, to, classes) => {
    html += `${escapeHtml(code.slice(at, from))}<span class="${classes}">${escapeHtml(code.slice(from, to))}</span>`;
    at = to;
  });
  return html + escapeHtml(code.slice(at));
}
