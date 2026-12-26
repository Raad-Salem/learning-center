import { describe, expect, it } from 'vitest';
import { readCatalog } from '../../vite-plugins/content.ts';
import { parseLesson } from './parse.ts';

const lesson = (body: string) => parseLesson(`---\ntitle: T\nsummary: S\nminutes: 5\n---\n${body}`, 'html', 'x');

describe('parseLesson', () => {
  it('splits prose, live code and activities in order', () => {
    const { blocks, activities } = lesson(
      ['intro', '```js live', '1 + 1', '```', ':::quiz', 'Q?', '- [ ] a', '- [x] b', '> why', ':::', ':::sim subnet', ':::'].join('\n'),
    );
    expect(blocks.map((b) => b.type)).toEqual(['prose', 'live', 'quiz', 'sim']);
    expect(activities).toEqual(['quiz-1']);
    expect(blocks[2]).toMatchObject({ question: 'Q?', explain: 'why', options: [{ correct: false }, { correct: true }] });
  });

  it('reads every part of an exercise', () => {
    const { blocks } = lesson(
      [':::exercise js Add up', 'Do it.', '```js starter', 'a', '```', '```js solution', 'b', '```', '```js check', 'c', '```', '```hint', 'h1', '```', '```hint', 'h2', '```', ':::'].join('\n'),
    );
    expect(blocks[0]).toMatchObject({ engine: 'js', title: 'Add up', body: 'Do it.', starter: 'a', solution: 'b', check: 'c', hints: ['h1', 'h2'] });
  });

  it('keeps an illustration inside the instructions of an exercise', () => {
    const { blocks } = lesson([':::exercise shell Tree', 'Make this:', '```text', 'blog/', '```', 'Then stop.', '```bash solution', 'mkdir blog', '```', ':::'].join('\n'));
    expect(blocks[0]).toMatchObject({ body: 'Make this:\n```text\nblog/\n```\nThen stop.', solution: 'mkdir blog' });
  });

  it('works with Windows line endings', () => {
    expect(parseLesson('---\r\ntitle: T\r\nsummary: S\r\nminutes: 5\r\n---\r\nhi\r\n', 'a', 'b').blocks).toHaveLength(1);
  });

  it.each([
    ['a quiz with two right answers', ':::quiz\nQ\n- [x] a\n- [x] b\n:::'],
    ['an unclosed block', ':::quiz\nQ'],
    ['an unknown engine', '```ruby live\n1\n```'],
    ['an exercise with no solution', ':::exercise js T\n```js starter\na\n```\n:::'],
    ['a fill with no blank', ':::fill\n```js\na\n```\n:::'],
  ])('rejects %s', (_, body) => {
    expect(() => lesson(body)).toThrow(/^html\/x: /);
  });
});

describe('content', () => {
  const tracks = readCatalog(process.cwd());

  it('gives every track lessons with unique ids', () => {
    for (const track of tracks) {
      expect(track.lessons.length, track.id).toBeGreaterThan(0);
      expect(new Set(track.lessons.map((l) => l.id)).size, track.id).toBe(track.lessons.length);
    }
  });

  it('gives every lesson something to do', () => {
    expect(tracks.flatMap((t) => t.lessons).filter((l) => l.activities.length === 0)).toEqual([]);
  });

  it('only points to tracks that exist', () => {
    const ids = tracks.map((t) => t.id);
    for (const track of tracks) for (const id of track.after) expect(ids).toContain(id);
  });
});
