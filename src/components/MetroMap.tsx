import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { inkOn, minutesCount, tracks } from '../lib/catalog.ts';
import { resumeAt } from '../lib/journey.ts';
import { useProgress } from '../lib/progress.ts';

type Point = [number, number];

interface Layout {
  path: Point[];
  /** Middle of the line's name sign. */
  sign: Point;
  /** Transfer corridors to the lines it meets. */
  joins?: [Point, Point][];
}

// Drawn by hand. Learning flows right to left, like the text, and the top right stays empty for the headline.
const WIDTH = 1200;
const HEIGHT = 730;
const layout: Record<string, Layout> = {
  start: { path: [[975, 590], [1110, 590], [1150, 550], [1150, 415]], sign: [1046, 556], joins: [[[1150, 415], [1150, 380]]] },
  git: { path: [[420, 155], [420, 130], [460, 90], [640, 90]], sign: [560, 124], joins: [[[420, 190], [420, 155]]] },
  html: { path: [[1150, 380], [800, 380]], sign: [1108, 346] },
  css: { path: [[765, 380], [640, 380], [560, 300]], sign: [700, 414], joins: [[[800, 380], [765, 380]]] },
  js: { path: [[535, 275], [450, 190], [170, 190], [80, 280], [80, 370]], sign: [360, 224], joins: [[[560, 300], [535, 275]]] },
  ts: { path: [[80, 405], [80, 480], [140, 540], [260, 540]], sign: [200, 504], joins: [[[80, 370], [80, 405]]] },
  react: { path: [[295, 540], [530, 540]], sign: [460, 574], joins: [[[260, 540], [295, 540]]] },
  native: { path: [[565, 540], [645, 620], [820, 620]], sign: [752, 654], joins: [[[530, 540], [565, 540]]] },
  sql: { path: [[310, 155], [310, 130], [270, 90], [70, 90]], sign: [130, 124], joins: [[[310, 190], [310, 155]]] },
  xml: { path: [[1050, 415], [1050, 460], [1010, 500], [930, 500]], sign: [964, 466], joins: [[[1050, 380], [1050, 415]]] },
  seo: { path: [[880, 415], [880, 450], [830, 500], [760, 500]], sign: [790, 466], joins: [[[880, 380], [880, 415]]] },
  perf: { path: [[400, 505], [400, 460], [440, 420], [560, 420]], sign: [486, 386], joins: [[[400, 540], [400, 505]]] },
  lb: { path: [[595, 420], [625, 420], [745, 540], [860, 540]], sign: [790, 574], joins: [[[560, 420], [595, 420]], [[860, 540], [895, 575]]] },
  ccna: { path: [[1150, 660], [980, 660], [895, 575]], sign: [1106, 694] },
  python: { path: [[480, 640], [120, 640]], sign: [540, 640] },
  java: { path: [[480, 694], [120, 694]], sign: [532, 694] },
};
const river: Point[] = [[-40, 312], [230, 312], [345, 427], [345, 470], [640, 765]];

/** Spreads n points evenly along a bent line. */
export function stationsOn(path: Point[], n: number): Point[] {
  const legs = path.slice(1).map((to, i) => ({ from: path[i]!, to, length: Math.hypot(to[0] - path[i]![0], to[1] - path[i]![1]) }));
  const total = legs.reduce((sum, leg) => sum + leg.length, 0);
  return Array.from({ length: n }, (_, i) => {
    let left = n === 1 ? 0 : (total * i) / (n - 1);
    for (const leg of legs) {
      if (left <= leg.length + 0.001) {
        const t = leg.length ? left / leg.length : 0;
        return [leg.from[0] + (leg.to[0] - leg.from[0]) * t, leg.from[1] + (leg.to[1] - leg.from[1]) * t];
      }
      left -= leg.length;
    }
    return path.at(-1)!;
  });
}

const draw = (path: Point[]) => `M${path.map((p) => p.join(' ')).join('L')}`;

// The lines draw themselves on the first look at the map, not on every return to it.
let seen = false;

export function MetroMap({ route }: { route?: string[] }) {
  const { done, last } = useProgress();
  const [tip, setTip] = useState<{ at: Point; title: string; note: string }>();
  const [entering] = useState(() => !seen);
  useEffect(() => {
    seen = true;
  }, []);
  const shown = (id: string) => !route || route.includes(id);
  const resume = resumeAt(done, last);
  const here = resume ? `${resume.track.id}/${resume.lesson.id}` : `${tracks[0]!.id}/${tracks[0]!.lessons[0]!.id}`;
  // A phone shows only part of the map, so it opens around the station you are at.
  const [trackHere, lessonHere] = here.split('/');
  const lineHere = tracks.find((t) => t.id === trackHere)!;
  const at = stationsOn(layout[trackHere!]!.path, lineHere.lessons.length)[lineHere.lessons.findIndex((l) => l.id === lessonHere)]!;
  const around = { '--x': at[0] / WIDTH, '--y': at[1] / HEIGHT } as React.CSSProperties;
  return (
    <div className={entering ? 'map entering' : 'map'} style={around} onMouseLeave={() => setTip(undefined)}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label="خريطة المسارات">
        <path className="river" d={draw(river)} />
        <g className="corridors">
          {tracks.flatMap((track) => (layout[track.id]?.joins ?? []).map((join, i) => <path key={track.id + i} d={draw(join)} className={shown(track.id) ? undefined : 'off'} />))}
        </g>
        {tracks.map((track, order) => {
          const line = layout[track.id];
          if (!line) return null;
          const width = track.name.length * 9.8 + 30;
          return (
            <g key={track.id} className={shown(track.id) ? 'line' : 'line off'} style={{ '--line': track.color, '--order': order } as React.CSSProperties}>
              <path className="rail" d={draw(line.path)} pathLength={1} />
              {stationsOn(line.path, track.lessons.length).map((at, i) => {
                const lesson = track.lessons[i]!;
                const key = `${track.id}/${lesson.id}`;
                const show = () => setTip({ at, title: lesson.title, note: done[key] ? 'محطة مضاءة' : minutesCount(lesson.minutes) });
                return (
                  <Link
                    key={key}
                    to={`/t/${key}`}
                    className={`station${done[key] ? ' lit' : ''}${key === here ? ' here' : ''}`}
                    aria-label={`${track.name}: ${lesson.title}${done[key] ? ' (مضاءة)' : ''}`}
                    // Tab moves between the lines. Every lesson is also on its line's page, one step away.
                    tabIndex={-1}
                    onMouseEnter={show}
                  >
                    {key === here && <circle cx={at[0]} cy={at[1]} r="9" className="pulse" />}
                    <circle cx={at[0]} cy={at[1]} r="11" className="hit" />
                    <circle cx={at[0]} cy={at[1]} r={key === here ? 8 : 6} className="dot" />
                  </Link>
                );
              })}
              <Link to={`/t/${track.id}`} className="sign">
                <rect x={line.sign[0] - width / 2} y={line.sign[1] - 15} width={width} height="30" rx="7" fill={track.color} />
                <text x={line.sign[0]} y={line.sign[1] + 6} textAnchor="middle" fill={inkOn(track.color)}>{track.name}</text>
              </Link>
            </g>
          );
        })}
      </svg>
      {tip && (
        <p className="tip" aria-hidden="true" style={{ left: `${(tip.at[0] / WIDTH) * 100}%`, top: `${(tip.at[1] / HEIGHT) * 100}%` }}>
          <strong>{tip.title}</strong>
          <span>{tip.note}</span>
        </p>
      )}
    </div>
  );
}
