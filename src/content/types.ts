export type EngineId = 'html' | 'js' | 'ts' | 'react' | 'native' | 'python' | 'sql' | 'xml' | 'ios' | 'shell';

export type SimId = 'loadbalancer' | 'subnet' | 'binary' | 'serp' | 'request';

export interface Exercise {
  type: 'exercise';
  id: string;
  engine: EngineId;
  title: string;
  body: string;
  starter: string;
  solution: string;
  check: string;
  setup: string;
  hints: string[];
}

export interface Quiz {
  type: 'quiz';
  id: string;
  question: string;
  options: { text: string; correct: boolean }[];
  explain: string;
}

export interface Order {
  type: 'order';
  id: string;
  question: string;
  lang: string;
  lines: string[];
  explain: string;
}

/** Code with blanks written as [[answer]] or [[answer|also accepted]]. */
export interface Fill {
  type: 'fill';
  id: string;
  question: string;
  lang: string;
  code: string;
  explain: string;
}

export interface Predict {
  type: 'predict';
  id: string;
  question: string;
  lang: string;
  code: string;
  answer: string;
  explain: string;
}

export type Activity = Exercise | Quiz | Order | Fill | Predict;

export type Block =
  | { type: 'prose'; md: string }
  | { type: 'live'; engine: EngineId; code: string; setup: string }
  | { type: 'note'; kind: 'note' | 'project' | 'warning'; title: string; md: string }
  | { type: 'sim'; sim: SimId }
  | Activity;

export interface LessonMeta {
  id: string;
  track: string;
  title: string;
  summary: string;
  minutes: number;
  activities: string[];
}

export interface Lesson extends LessonMeta {
  blocks: Block[];
}

export interface TrackMeta {
  id: string;
  /** One or two letters shown in the line's round badge, like the badges on metro signs. */
  code: string;
  name: string;
  tagline: string;
  color: string;
  /** Track ids worth finishing first. */
  after: string[];
  lessons: LessonMeta[];
}

export function isActivity(block: Block): block is Activity {
  return ['exercise', 'quiz', 'order', 'fill', 'predict'].includes(block.type);
}
