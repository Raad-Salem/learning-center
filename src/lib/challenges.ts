import type { Exercise, Lesson } from '../content/types.ts';
import { loadLesson } from './catalog.ts';

/** Each set is one file in content/challenges, with its exercises grouped under level headings. */
export const sets = [
  { id: 'html', name: 'صفحات الويب', after: 'html' },
  { id: 'js', name: 'JavaScript', after: 'js' },
  { id: 'python', name: 'Python', after: 'python' },
  { id: 'sql', name: 'SQL', after: 'sql' },
  { id: 'shell', name: 'Terminal وGit', after: 'git' },
];

export interface Challenge {
  key: string;
  level: string;
  exercise: Exercise;
}

export function challengesIn(lesson: Lesson): Challenge[] {
  let level = '';
  return lesson.blocks.flatMap((block) => {
    if (block.type === 'prose') level = /^## (.+)$/m.exec(block.md)?.[1] ?? level;
    return block.type === 'exercise' ? [{ key: `challenges/${lesson.id}#${block.id}`, level, exercise: block }] : [];
  });
}

export const loadSet = (id: string) => loadLesson('challenges', id);
