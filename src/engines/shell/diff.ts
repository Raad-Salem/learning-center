export const toLines = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'));

/** For each line of a, the line of b it stays equal to, or -1. Lesson files are short, so the plain table is enough. */
function matches(a: string[], b: string[]): number[] {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) best[i]![j] = a[i] === b[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
  }
  const pairs = new Array<number>(a.length).fill(-1);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) pairs[i++] = j++;
    else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else j++;
  }
  return pairs;
}

type Change = { sign: ' ' | '-' | '+'; text: string };

export function changes(before: string, after: string): Change[] {
  const a = toLines(before);
  const b = toLines(after);
  const pairs = matches(a, b);
  const out: Change[] = [];
  let j = 0;
  a.forEach((text, i) => {
    if (pairs[i] === -1) out.push({ sign: '-', text });
    else {
      while (j < pairs[i]!) out.push({ sign: '+', text: b[j++]! });
      out.push({ sign: ' ', text });
      j++;
    }
  });
  while (j < b.length) out.push({ sign: '+', text: b[j++]! });
  return out;
}

/** The body of a "git diff", with three unchanged lines around every change. */
export function hunks(before: string, after: string): string[] {
  const all = changes(before, after);
  const near = all.map((_, i) => all.slice(Math.max(0, i - 3), i + 4).some((c) => c.sign !== ' '));
  const out: string[] = [];
  let [a, b] = [0, 0];
  for (let i = 0; i < all.length; ) {
    if (!near[i]) {
      a++;
      b++;
      i++;
      continue;
    }
    let end = i;
    while (end < all.length && near[end]) end++;
    const part = all.slice(i, end);
    const [olds, news] = [part.filter((c) => c.sign !== '+').length, part.filter((c) => c.sign !== '-').length];
    const range = (at: number, n: number) => (n === 1 ? `${at + 1}` : `${n ? at + 1 : at},${n}`);
    out.push(`@@ -${range(a, olds)} +${range(b, news)} @@`, ...part.map((c) => c.sign + c.text));
    a += olds;
    b += news;
    i = end;
  }
  return out;
}

/** Combines two edits of one file. Regions both sides changed differently come back between conflict markers. */
export function merge3(base: string, ours: string, theirs: string, label: string): { text: string; conflict: boolean } {
  const [o, a, b] = [toLines(base), toLines(ours), toLines(theirs)];
  const [toA, toB] = [matches(o, a), matches(o, b)];
  const same = (x: string[], y: string[]) => x.length === y.length && x.every((line, i) => line === y[i]);
  const out: string[] = [];
  let conflict = false;
  let [i, ia, ib] = [0, 0, 0];
  while (i <= o.length) {
    let k = i;
    while (k < o.length && (toA[k] === -1 || toB[k] === -1)) k++;
    const [was, mine, other] = [o.slice(i, k), a.slice(ia, k < o.length ? toA[k] : undefined), b.slice(ib, k < o.length ? toB[k] : undefined)];
    if (same(mine, was) || same(mine, other)) out.push(...other);
    else if (same(other, was)) out.push(...mine);
    else {
      conflict = true;
      out.push('<<<<<<< HEAD', ...mine, '=======', ...other, `>>>>>>> ${label}`);
    }
    if (k === o.length) break;
    out.push(o[k]!);
    [i, ia, ib] = [k + 1, toA[k]! + 1, toB[k]! + 1];
  }
  return { text: out.length ? `${out.join('\n')}\n` : '', conflict };
}
