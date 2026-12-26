import { Link } from 'react-router';
import { inkOn, tracks } from '../lib/catalog.ts';
import { useProgress } from '../lib/progress.ts';

type Point = [number, number];

interface Layout {
  path: Point[];
  /** Middle of the line's name sign. */
  sign: Point;
  /** Transfer corridors to the stations of the tracks this one builds on. */
  joins?: [Point, Point][];
}

// Drawn by hand on a 1200 × 600 sheet. Learning flows right to left, like the text.
const layout: Record<string, Layout> = {
  html: { path: [[1150, 80], [800, 80]], sign: [1104, 46] },
  css: { path: [[765, 80], [675, 170], [560, 170]], sign: [782, 138], joins: [[[800, 80], [765, 80]]] },
  js: { path: [[525, 170], [455, 240], [150, 240], [60, 330], [60, 370]], sign: [440, 274], joins: [[[560, 170], [525, 170]]] },
  ts: { path: [[60, 405], [60, 460], [110, 510], [230, 510]], sign: [182, 474], joins: [[[60, 370], [60, 405]]] },
  react: { path: [[265, 510], [500, 510]], sign: [400, 546], joins: [[[230, 510], [265, 510]]] },
  native: { path: [[535, 510], [580, 555], [790, 555]], sign: [686, 521], joins: [[[500, 510], [535, 510]]] },
  sql: { path: [[290, 205], [290, 140], [230, 80], [70, 80]], sign: [120, 114], joins: [[[290, 240], [290, 205]]] },
  xml: { path: [[1050, 115], [1050, 170], [1010, 210], [950, 210]], sign: [1090, 186], joins: [[[1050, 80], [1050, 115]]] },
  seo: { path: [[880, 115], [880, 190], [820, 250], [690, 250]], sign: [752, 216], joins: [[[880, 80], [880, 115]]] },
  perf: { path: [[330, 475], [330, 410], [390, 350], [520, 350]], sign: [462, 316], joins: [[[330, 510], [330, 475]]] },
  lb: { path: [[555, 350], [660, 350], [740, 430]], sign: [632, 316], joins: [[[520, 350], [555, 350]], [[740, 430], [775, 430]]] },
  ccna: { path: [[1150, 500], [900, 500], [830, 430], [775, 430]], sign: [1096, 534] },
  java: { path: [[1150, 410], [920, 410]], sign: [1104, 444] },
  python: { path: [[1150, 310], [920, 310]], sign: [1104, 344] },
};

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

export function MetroMap({ route }: { route?: string[] }) {
  const { done, last } = useProgress();
  const shown = (id: string) => !route || route.includes(id);
  return (
    <svg className="metro" viewBox="0 0 1200 600" role="group" aria-label="خريطة المسارات">
      <g className="corridors">
        {tracks.flatMap((track) => (layout[track.id]?.joins ?? []).map((join, i) => <path key={track.id + i} d={draw(join)} className={shown(track.id) ? undefined : 'off'} />))}
      </g>
      {tracks.map((track) => {
        const line = layout[track.id];
        if (!line) return null;
        const width = track.name.length * 9.5 + 28;
        return (
          <g key={track.id} className={shown(track.id) ? 'line' : 'line off'} style={{ '--line': track.color } as React.CSSProperties}>
            <path className="rail" d={draw(line.path)} />
            {stationsOn(line.path, track.lessons.length).map(([x, y], i) => {
              const lesson = track.lessons[i]!;
              const key = `${track.id}/${lesson.id}`;
              const state = done[key] ? 'done' : last === key ? 'here' : '';
              return (
                <Link key={key} to={`/t/${key}`} className={`station ${state}`} aria-label={`${track.name}: ${lesson.title}${done[key] ? ' (منتهٍ)' : ''}`}>
                  <title>{`${lesson.title}${done[key] ? ' (منتهٍ)' : ''}`}</title>
                  <circle cx={x} cy={y} r="11" className="hit" />
                  <circle cx={x} cy={y} r={state === 'here' ? 8 : 5.5} className="dot" />
                </Link>
              );
            })}
            <Link to={`/t/${track.id}`} className="sign">
              <rect x={line.sign[0] - width / 2} y={line.sign[1] - 14} width={width} height="28" rx="6" fill={track.color} />
              <text x={line.sign[0]} y={line.sign[1] + 5} textAnchor="middle" fill={inkOn(track.color)}>{track.name}</text>
            </Link>
          </g>
        );
      })}
    </svg>
  );
}
