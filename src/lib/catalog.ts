import { tracks } from 'virtual:catalog';
import { parseLesson } from '../content/parse.ts';
import type { Lesson, TrackMeta } from '../content/types.ts';

export { tracks };

const files = import.meta.glob<string>('/content/*/*.md', { query: '?raw', import: 'default' });
const byId = new Map(
  Object.entries(files).map(([path, load]) => {
    const [, track, file] = /\/content\/([^/]+)\/\d+-(.+)\.md$/.exec(path)!;
    return [`${track}/${file}`, load] as [string, typeof load];
  }),
);

export const findTrack = (id: string | undefined): TrackMeta | undefined => tracks.find((t) => t.id === id);

const cache = new Map<string, Promise<Lesson>>();

/** Cached so React's use() sees the same promise on every render. */
export function loadLesson(track: string, id: string): Promise<Lesson> {
  const key = `${track}/${id}`;
  let lesson = cache.get(key);
  if (!lesson) {
    const load = byId.get(key);
    if (!load) return Promise.reject(new Error(`لا يوجد درس باسم ${key}`));
    lesson = load().then((raw) => parseLesson(raw, track, id));
    cache.set(key, lesson);
  }
  return lesson;
}

/** Goals a learner can pick on the home page, each an ordered trip across tracks. */
export const routes: { id: string; name: string; why: string; tracks: string[] }[] = [
  { id: 'apps', name: 'مواقع وتطبيقات React', why: 'من صفحة HTML حتى تطبيق موبايل متصل بقاعدة بيانات.', tracks: ['start', 'html', 'css', 'js', 'git', 'ts', 'react', 'native', 'sql'] },
  { id: 'web', name: 'مواقع سريعة وظاهرة في البحث', why: 'بناء الصفحة ثم تحسين ظهورها وسرعتها.', tracks: ['start', 'html', 'css', 'js', 'git', 'seo', 'react', 'perf'] },
  { id: 'backend', name: 'الباك إند والبيانات', why: 'لغات الخادم، وقواعد البيانات، وتحمّل الضغط.', tracks: ['start', 'python', 'git', 'sql', 'java', 'lb'] },
  { id: 'data', name: 'Python والبيانات', why: 'أتمتة الأعمال المتكررة، وتحليل الأرقام، وسؤال قواعد البيانات.', tracks: ['start', 'python', 'sql', 'git'] },
  { id: 'network', name: 'الشبكات وCCNA', why: 'من تقسيم العناوين حتى توزيع الأحمال.', tracks: ['ccna', 'lb'] },
];

/** Dark or light text, whichever reads better on a line colour. */
export function inkOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (light + 0.05) >= (light + 0.05) / 0.0732 ? '#ffffff' : '#0a2e36';
}

/** Arabic plural for a counted noun: 1, 2, 3-10, then 11 and up. */
export function count(n: number, [one, two, few, many]: [string, string, string, string]): string {
  if (n === 1) return one;
  if (n === 2) return two;
  const rest = n % 100;
  return `${n} ${rest >= 3 && rest <= 10 ? few : many}`;
}
export const lessonsCount = (n: number) => (n === 0 ? 'لا دروس بعد' : count(n, ['درس واحد', 'درسان', 'دروس', 'درسًا']));
export const stationsCount = (n: number) => count(n, ['محطة واحدة', 'محطتان', 'محطات', 'محطة']);
export const daysCount = (n: number) => count(n, ['يوم واحد', 'يومان', 'أيام', 'يومًا']);
export const hoursCount = (n: number) => count(n, ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة']);
export const minutesCount = (n: number) => count(n, ['دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة']);
