import { javascriptLanguage } from '@codemirror/lang-javascript';

const COMMENT = /Comment$/;

/**
 * Makes every loop report each round, so one that never ends stops with a message.
 * A preview can share its thread with this page. There, a stuck loop would freeze the whole tab.
 * Everything is added inside existing lines, so line numbers in errors stay right.
 */
export function guardLoops(code: string): string {
  const inserts: { at: number; text: string }[] = [];
  let broken = false;
  javascriptLanguage.parser.parse(code).iterate({
    enter(ref) {
      if (ref.type.isError) broken = true;
      if (!/^(For|While|Do)Statement$/.test(ref.name)) return;
      let body = ref.name === 'DoStatement' ? ref.node.firstChild?.nextSibling : ref.node.lastChild;
      while (body && COMMENT.test(body.name)) body = ref.name === 'DoStatement' ? body.nextSibling : body.prevSibling;
      if (!body) return;
      if (body.name === 'Block') inserts.push({ at: body.from + 1, text: '__lcTurn();' });
      else inserts.push({ at: body.from, text: '{__lcTurn();' }, { at: body.to, text: '}' });
    },
  });
  // Code that does not parse never runs. Leave it alone, so its error is about what the learner wrote.
  if (broken) return code;
  // At the same place, the end of an inner loop comes before anything that follows it.
  inserts.sort((a, b) => a.at - b.at || Number(b.text === '}') - Number(a.text === '}'));
  let out = '';
  let at = 0;
  for (const insert of inserts) {
    out += code.slice(at, insert.at) + insert.text;
    at = insert.at;
  }
  return out + code.slice(at);
}

/** The same for every script written inside a page. */
export const guardPage = (html: string) =>
  html.replace(/(<script\b([^>]*)>)([\s\S]*?)(?=<\/script)/gi, (all, open: string, attributes: string, code: string) =>
    /\bsrc\s*=/i.test(attributes) || /\btype\s*=\s*["']?(?!module|text\/javascript|application\/javascript)\w/i.test(attributes) ? all : open + guardLoops(code),
  );

/** Defines what the loops call. Waiting for an answer in a dialog is slow too, so the clock alone does not decide. */
export const LOOP_GUARD = `
{
  const later = globalThis.setTimeout.bind(globalThis);
  let since, rounds;
  globalThis.__lcTurn = () => {
    if (since === undefined) {
      since = performance.now();
      rounds = 0;
      later(() => { since = undefined; }, 0);
    } else if (++rounds > 1000 && performance.now() - since > 1000) throw new Error('الحلقة لم تتوقف. راجع شرط توقفها.');
  };
}`;
