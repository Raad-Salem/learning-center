import type { Step } from '../engines/types.ts';

export interface Moment {
  line: number;
  /** The function we are inside, or an empty string for the main program. */
  place: string;
  vars: { name: string; value: string; fresh: boolean }[];
  /** How many printed lines exist once this line has run. */
  logs: number;
  /** What the line did, in plain Arabic. Markdown. */
  said: string[];
}

const code = (text: string) => `\`${text.replaceAll('`', "'")}\``;

/** Turns raw snapshots into a story: each moment is one line of code and what changed because of it. */
export function tell(steps: Step[], source: string, printed: string[]): Moment[] {
  const lines = source.split('\n');
  /** What we last saw in each function, to compare with when we come back to it. */
  const memory = new Map<string, Map<string, string>>();
  const stack = [''];
  const moments: Moment[] = [];
  steps.forEach((step, i) => {
    memory.set(step.place, new Map(step.vars));
    if (!step.line) return;
    const after = steps[i + 1] ?? { ...step, logs: printed.length };
    const said: string[] = [];
    if (after.place !== step.place) {
      const known = stack.lastIndexOf(after.place);
      if (known === -1) {
        stack.push(after.place);
        const values = after.vars.filter(([name, value]) => step.vars.every(([n, v]) => n !== name || v !== value));
        said.push(`دخلنا الدالة ${code(after.place)}${values.length ? `، ومعها ${values.map(([n, v]) => `${code(n)} = ${code(v)}`).join(' و')}` : ''}.`);
      } else {
        stack.length = known + 1;
        said.push(`انتهت الدالة ${code(step.place)} ورجعنا إلى ${after.place ? `الدالة ${code(after.place)}` : 'البرنامج الرئيسي'}.`);
      }
    }
    const before = memory.get(after.place) ?? new Map<string, string>();
    const entered = said[0]?.startsWith('دخلنا');
    const fresh = new Set<string>();
    for (const [name, value] of after.vars) {
      if (before.get(name) === value) continue;
      fresh.add(name);
      if (entered) continue;
      said.push(before.has(name) ? `${code(name)} تغيّر من ${code(before.get(name)!)} إلى ${code(value)}.` : `${code(name)} صار موجودًا، وقيمته ${code(value)}.`);
    }
    for (const text of printed.slice(step.logs, after.logs)) said.push(`طبع ${code(text)}.`);
    if (!said.length) {
      const text = lines[step.line - 1]?.trim() ?? '';
      if (/^(def|class) /.test(text)) said.push('عرّف هذا الاسم فقط. الكود الذي بداخله لا يعمل حتى نناديه.');
      else if (/^(if|elif|\}?\s*else|while|for)\b/.test(text)) {
        said.push(after.line === step.line ? 'فحص الشرط.' : after.line ? `فحص، ثم انتقل إلى السطر ${after.line}.` : 'فحص، ثم انتهى البرنامج.');
      } else said.push('لم يغيّر أي متغير.');
    }
    moments.push({ line: step.line, place: after.place, vars: after.vars.map(([name, value]) => ({ name, value, fresh: fresh.has(name) })), logs: after.logs, said });
  });
  return moments;
}
