import type { Activity, Block, EngineId, Lesson, SimId } from './types.ts';
import { isActivity } from './types.ts';

const ENGINES: EngineId[] = ['html', 'js', 'ts', 'react', 'native', 'python', 'sql', 'xml', 'ios', 'shell'];
/** What a fence inside an exercise can be for. */
const ROLES = ['starter', 'solution', 'check', 'setup', 'hint'];
const SIMS: SimId[] = ['loadbalancer', 'subnet', 'binary', 'serp', 'request'];

interface Fence {
  info: string[];
  code: string;
}

/** Splits text into fenced code blocks and whatever is left around them. A fence that `keep` accepts stays in the text. */
function splitFences(text: string, keep = (_info: string[]) => false): { fences: Fence[]; rest: string } {
  const fences: Fence[] = [];
  const rest: string[] = [];
  let open: { mark: string; info: string[]; lines: string[] } | null = null;
  for (const line of text.split('\n')) {
    if (open) {
      if (line.trim() === open.mark) {
        if (keep(open.info)) rest.push(open.mark + open.info.join(' '), ...open.lines, open.mark);
        else fences.push({ info: open.info, code: open.lines.join('\n') });
        open = null;
      } else {
        open.lines.push(line);
      }
      continue;
    }
    const start = /^(`{3,})(.*)$/.exec(line);
    if (start) open = { mark: start[1]!, info: start[2]!.trim().split(/\s+/), lines: [] };
    else rest.push(line);
  }
  if (open) throw new Error(`Unclosed code fence: ${open.info.join(' ')}`);
  return { fences, rest: rest.join('\n').trim() };
}

/** Lines starting with ">" at the end of a block are its explanation. */
function splitExplain(text: string): { body: string; explain: string } {
  const body: string[] = [];
  const explain: string[] = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('>')) explain.push(line.replace(/^>\s?/, ''));
    else body.push(line);
  }
  return { body: body.join('\n').trim(), explain: explain.join('\n').trim() };
}

function parseContainer(kind: string, arg: string, text: string, id: string): Block {
  if (kind === 'sim') {
    if (!SIMS.includes(arg as SimId)) throw new Error(`Unknown sim "${arg}"`);
    return { type: 'sim', sim: arg as SimId };
  }

  if (kind === 'note' || kind === 'project' || kind === 'warning') {
    return { type: 'note', kind, title: arg, md: text.trim() };
  }

  if (kind === 'quiz') {
    const options: { text: string; correct: boolean }[] = [];
    const question: string[] = [];
    const { body, explain } = splitExplain(text);
    for (const line of body.split('\n')) {
      const option = /^- \[( |x)\] (.*)$/.exec(line);
      if (option) options.push({ correct: option[1] === 'x', text: option[2]! });
      else question.push(line);
    }
    if (options.length < 2) throw new Error('A quiz needs at least two options');
    if (options.filter((o) => o.correct).length !== 1) throw new Error('A quiz needs exactly one correct option');
    return { type: 'quiz', id, question: question.join('\n').trim(), options, explain };
  }

  if (kind === 'exercise') {
    const [engine, ...title] = arg.split(/\s+/);
    if (!ENGINES.includes(engine as EngineId)) throw new Error(`Unknown engine "${engine}"`);
    // A fence without a role is an illustration in the instructions.
    const { fences, rest } = splitFences(text, (info) => !info.some((word) => ROLES.includes(word)));
    const pick = (role: string) => fences.filter((f) => f.info.includes(role)).map((f) => f.code);
    const solution = pick('solution')[0];
    if (solution === undefined) throw new Error('An exercise needs a solution fence');
    return {
      type: 'exercise',
      id,
      engine: engine as EngineId,
      title: title.join(' '),
      body: rest,
      starter: pick('starter')[0] ?? '',
      solution,
      check: pick('check')[0] ?? '',
      setup: pick('setup')[0] ?? '',
      hints: pick('hint'),
    };
  }

  if (kind === 'order' || kind === 'fill' || kind === 'predict') {
    const { fences, rest } = splitFences(text);
    const { body, explain } = splitExplain(rest);
    const code = fences[0];
    if (!code) throw new Error(`A ${kind} block needs a code fence`);
    const base = { id, question: body, lang: code.info[0] ?? '', explain };
    if (kind === 'order') {
      return { type: 'order', ...base, lines: code.code.split('\n').filter((l) => l.trim() !== '') };
    }
    if (kind === 'fill') {
      if (!/\[\[.+?\]\]/.test(code.code)) throw new Error('A fill block needs at least one [[blank]]');
      return { type: 'fill', ...base, code: code.code };
    }
    const answer = fences.find((f) => f.info.includes('answer'));
    if (!answer) throw new Error('A predict block needs an answer fence');
    return { type: 'predict', ...base, code: code.code, answer: answer.code };
  }

  throw new Error(`Unknown block "${kind}"`);
}

/** Turns ```js live fences inside prose into runnable blocks. */
function parseProse(text: string): Block[] {
  const blocks: Block[] = [];
  const buffer: string[] = [];
  const flush = () => {
    const md = buffer.join('\n').trim();
    if (md) blocks.push({ type: 'prose', md });
    buffer.length = 0;
  };
  let live: { engine: EngineId; lines: string[] } | null = null;
  let inFence = false;
  for (const line of text.split('\n')) {
    if (live) {
      if (line.trim() === '```') {
        blocks.push({ type: 'live', engine: live.engine, code: live.lines.join('\n'), setup: '' });
        live = null;
      } else live.lines.push(line);
      continue;
    }
    const start = !inFence && /^```(\w+) live$/.exec(line.trim());
    if (start) {
      const engine = start[1] as EngineId;
      if (!ENGINES.includes(engine)) throw new Error(`Unknown engine "${engine}"`);
      flush();
      live = { engine, lines: [] };
      continue;
    }
    if (line.startsWith('```')) inFence = !inFence;
    buffer.push(line);
  }
  if (live || inFence) throw new Error('Unclosed code fence');
  flush();
  return blocks;
}

export function parseLesson(raw: string, track: string, id: string): Lesson {
  const text = raw.replace(/\r\n/g, '\n');
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!front) throw new Error(`${track}/${id}: missing front matter`);
  const meta: Record<string, string> = {};
  for (const line of front[1]!.split('\n')) {
    const pair = /^(\w+):\s*(.*)$/.exec(line);
    if (pair) meta[pair[1]!] = pair[2]!.trim();
  }
  if (!meta.title || !meta.summary || !Number(meta.minutes)) {
    throw new Error(`${track}/${id}: front matter needs title, summary and minutes`);
  }

  const blocks: Block[] = [];
  const counters: Record<string, number> = {};
  let prose: string[] = [];
  let container: { kind: string; arg: string; lines: string[]; at: number } | null = null;
  const flush = () => {
    blocks.push(...parseProse(prose.join('\n')));
    prose = [];
  };

  try {
    text.slice(front[0].length).split('\n').forEach((line, index) => {
      if (container) {
        if (line.trim() === ':::') {
          const n = (counters[container.kind] = (counters[container.kind] ?? 0) + 1);
          blocks.push(parseContainer(container.kind, container.arg, container.lines.join('\n'), `${container.kind}-${n}`));
          container = null;
        } else container.lines.push(line);
        return;
      }
      const start = /^:::(\w+)\s*(.*)$/.exec(line);
      if (start) {
        flush();
        container = { kind: start[1]!, arg: start[2]!.trim(), lines: [], at: index };
      } else prose.push(line);
    });
    if (container) throw new Error(`Unclosed ":::${(container as { kind: string }).kind}"`);
    flush();
  } catch (error) {
    throw new Error(`${track}/${id}: ${(error as Error).message}`);
  }

  return {
    id,
    track,
    title: meta.title,
    summary: meta.summary,
    minutes: Number(meta.minutes),
    activities: blocks.filter(isActivity).map((b: Activity) => b.id),
    blocks,
  };
}
