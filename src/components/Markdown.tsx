import { Marked } from 'marked';
import { memo } from 'react';
import { escapeHtml, highlight } from '../lib/highlight.ts';

const marked = new Marked({
  renderer: {
    code: ({ text, lang }) => `<pre class="code" dir="ltr" tabindex="0"><code>${highlight(text, lang?.split(' ')[0] ?? '')}</code></pre>`,
    codespan: ({ text }) => `<code dir="ltr">${escapeHtml(text)}</code>`,
    // A bare tag in a lesson is always meant to be read, never rendered.
    html: ({ text }) => escapeHtml(text),
    link({ href, tokens }) {
      const outside = /^https?:/.test(href);
      return `<a href="${escapeHtml(href)}"${outside ? ' target="_blank" rel="noreferrer"' : ''}>${this.parser.parseInline(tokens)}</a>`;
    },
    table({ header, rows }) {
      const cell = (tag: string, tokens: (typeof header)[number]['tokens']) => `<${tag}>${this.parser.parseInline(tokens)}</${tag}>`;
      return `<div class="table" tabindex="0"><table><thead><tr>${header.map((c) => cell('th', c.tokens)).join('')}</tr></thead><tbody>${rows
        .map((row) => `<tr>${row.map((c) => cell('td', c.tokens)).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
    },
  },
});

export const Markdown = memo(function Markdown({ text, inline = false }: { text: string; inline?: boolean }) {
  const html = (inline ? marked.parseInline(text) : marked.parse(text)) as string;
  return inline ? <span dangerouslySetInnerHTML={{ __html: html }} /> : <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
});
