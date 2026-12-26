import { htmlLanguage } from '@codemirror/lang-html';
import { nearest } from './explain.ts';

export interface Note {
  line: number;
  text: string;
}

/** What only a browser can answer: which tags and CSS it really knows. */
export interface Known {
  tag: (name: string) => boolean;
  css: (property: string, value: string) => boolean;
}

export const browserKnows: Known = {
  tag: (name) => name === 'svg' || name === 'math' || !(document.createElement(name) instanceof HTMLUnknownElement),
  css: (property, value) => CSS.supports(property, value),
};

const TAGS = 'html head body title meta link style script header nav main section article aside footer div span h1 h2 h3 h4 h5 h6 p a img ul ol li table thead tbody tr th td form label input button select option textarea strong em small br hr figure figcaption video audio source iframe details summary dialog template blockquote code pre time'.split(' ');
const PROPERTIES = 'color background background-color font-size font-weight font-family font-style line-height letter-spacing text-align text-decoration text-transform margin margin-top margin-bottom margin-left margin-right margin-inline margin-block padding padding-top padding-bottom padding-left padding-right padding-inline padding-block border border-top border-bottom border-radius border-color border-width width height max-width min-width max-height min-height display flex flex-direction flex-wrap justify-content align-items align-content align-self gap grid-template-columns grid-template-rows grid-column grid-row place-items position top right bottom left inset z-index overflow opacity box-shadow text-shadow transform transition animation cursor content list-style object-fit aspect-ratio visibility white-space box-sizing outline filter'.split(' ');

const LIMIT = 3;
/** Elements HTML lets you leave open. */
const OPTIONAL = 'html head body p li dt dd option optgroup thead tbody tfoot tr td th colgroup rp rt'.split(' ');

/** Every "property: value" in a stylesheet with its position. Text before a "{" is a selector, so it is left out. */
function declarations(css: string, inBlock: boolean): { items: { at: number; text: string; rule: string }[]; open: number | undefined } {
  const items: { at: number; text: string; rule: string }[] = [];
  const blocks: { at: number; rule: string }[] = inBlock ? [{ at: 0, rule: '' }] : [];
  let start = 0;
  let quote = '';
  let round = 0;
  const take = (end: number) => {
    const text = css.slice(start, end);
    const skip = /^\s*/.exec(text)![0].length;
    if (blocks.length && text.trim()) items.push({ at: start + skip, text: text.trim(), rule: blocks.at(-1)!.rule });
  };
  for (let i = 0; i <= css.length; i++) {
    const ch = css[i];
    if (quote) quote = ch === quote || ch === undefined ? '' : quote;
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') round++;
    else if (ch === ')') round--;
    else if (round > 0 && ch !== undefined) continue;
    else if (ch === '{') {
      blocks.push({ at: i, rule: css.slice(start, i).trim() });
      start = i + 1;
    } else if (ch === ';' || ch === '}' || ch === undefined) {
      take(i);
      start = i + 1;
      if (ch === '}') blocks.pop();
    }
  }
  return { items, open: inBlock ? undefined : blocks.at(-1)?.at };
}

/** Browsers forgive broken HTML and skip broken CSS without a word. This says out loud what they swallowed. */
export function lintPage(code: string, known: Known): Note[] {
  const notes = new Map<string, Note>();
  const note = (at: number, text: string) => {
    const line = code.slice(0, at).split('\n').length;
    notes.set(`${line}${text}`, { line, text });
  };
  const slice = (node: { from: number; to: number }) => code.slice(node.from, node.to);

  const lintCss = (from: number, to: number, inBlock: boolean) => {
    // Comments become spaces, so positions stay the same.
    const css = code.slice(from, to).replace(/\/\*[\s\S]*?(\*\/|$)/g, (c) => c.replace(/[^\n]/g, ' '));
    const { items, open } = declarations(css, inBlock);
    if (open !== undefined) note(from + open, 'القوس `{` فُتح هنا ولم يُغلق بـ `}`.');
    for (const { at, text, rule } of items) {
      const [, property = '', rest = ''] = /^([\w-]*)\s*:?([\s\S]*)$/.exec(text)!;
      const label = property.toLowerCase();
      // Descriptors of @font-face and friends follow rules of their own, and so do variables and vendor names.
      if (label.startsWith('-') || /^@(font-face|property|counter-style|page)/.test(rule) || text.startsWith('@')) continue;
      const missing = /\n\s*[\w-]+\s*:/.exec(rest);
      if (missing) {
        note(from + at, 'تنقص الفاصلة المنقوطة `;` في آخر هذا السطر، فضاع السطر الذي بعده أيضًا.');
        continue;
      }
      const value = rest.replace(/!important\s*$/, '').trim();
      if (!text.includes(':') || !label) note(from + at, `لم يفهم المتصفح \`${text.split('\n')[0]}\`. الصيغة هي: \`property: value;\``);
      else if (!known.css(label, 'inherit')) {
        const near = nearest(label, PROPERTIES);
        note(from + at, `لا توجد خاصية CSS اسمها \`${label}\`.${near ? ` هل قصدت \`${near}\`؟` : ''}`);
      } else if (!/var\(|env\(|attr\(/.test(value) && !known.css(label, value)) {
        const unit = /^-?\d+(\.\d+)?$/.test(value) && value !== '0' && known.css(label, `${value}px`);
        note(from + at, value ? `القيمة \`${value.length > 40 ? `${value.slice(0, 40)}…` : value}\` لا تناسب \`${label}\`، فتجاهلها المتصفح.${unit ? ` هل نسيت الوحدة، مثل \`${value}px\`؟` : ''}` : `الخاصية \`${label}\` بلا قيمة.`);
      }
    }
  };

  htmlLanguage.parser.parse(code).iterate({
    enter({ name, from, to, node }) {
      if (name === 'Script' || name === 'Comment') return false;
      if (name === 'StyleSheet') {
        lintCss(from, to, false);
        return false;
      }

      if (name === 'Element') {
        const open = node.firstChild!;
        const tag = open.getChild('TagName');
        if (!tag) return;
        const text = slice(tag).toLowerCase();
        if (!text.includes('-') && !known.tag(text)) {
          const near = nearest(text, TAGS);
          note(from, `لا يوجد وسم اسمه \`<${text}>\`.${near ? ` هل قصدت \`<${near}>\`؟` : ''}`);
        }
        if (!open.getChild('EndTag') && !open.getChild('SelfClosingEndTag')) note(from, `الوسم \`<${text}\` ينقصه \`>\` في آخره.`);
        else if (open.name === 'OpenTag' && !node.getChild('CloseTag') && !OPTIONAL.includes(text)) note(from, `الوسم \`<${text}>\` فُتح ولم يُغلق. أضف \`</${text}>\` بعد محتواه.`);
        // Drawings have a vocabulary of their own.
        if (text === 'svg' || text === 'math') return false;
      }
      if (name === 'MismatchedCloseTag') {
        const tag = node.getChild('TagName');
        note(from, `الوسم \`</${tag ? slice(tag) : ''}>\` يغلق شيئًا غير مفتوح هنا. تذكّر: ما يُفتح أخيرًا يُغلق أولًا.`);
      }
      if (name === 'Attribute') {
        const label = slice(node.firstChild!).toLowerCase();
        const value = node.getChild('AttributeValue');
        if (!value) return;
        const text = slice(value).replace(/^["']|["']$/g, '').trim();
        if (label === 'style') lintCss(value.from + 1, value.to - 1, true);
        if ((label === 'class' && text.startsWith('.')) || (label === 'id' && text.startsWith('#'))) {
          note(from, `اكتب \`${label}="${text.slice(1)}"\` بلا \`${text[0]}\`. الرمز \`${text[0]}\` يُكتب في CSS فقط.`);
        }
      }
    },
  });
  return [...notes.values()].sort((a, b) => a.line - b.line).slice(0, LIMIT);
}
