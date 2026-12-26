import type { TrackMeta } from '../content/types.ts';
import { inkOn } from '../lib/catalog.ts';
import { useProgress } from '../lib/progress.ts';
import { week } from '../lib/streak.ts';

export const lineColor = (track: TrackMeta) => ({ '--line': track.color, '--on-line': inkOn(track.color) }) as React.CSSProperties;

/** The round badge of a line, like the ones on metro signs. */
export function Bullet({ track }: { track: TrackMeta }) {
  return <span className="bullet" style={lineColor(track)} aria-hidden="true">{track.code}</span>;
}

/** A whole line in miniature, with a lamp for every finished lesson. */
export function Strip({ track }: { track: TrackMeta }) {
  const { done } = useProgress();
  return (
    <span className="strip" aria-hidden="true" style={lineColor(track)}>
      {track.lessons.map((l) => <i key={l.id} className={done[`${track.id}/${l.id}`] ? 'lit' : undefined} />)}
    </span>
  );
}

const weekday = new Intl.DateTimeFormat('ar', { weekday: 'narrow' });
const fullDay = new Intl.DateTimeFormat('ar', { weekday: 'long' });

export function WeekLamps() {
  const { days } = useProgress();
  return (
    <ol className="week" aria-label="أيام التعلّم في آخر أسبوع">
      {week(days).map((day) => (
        <li key={day.key} className={[day.learned && 'lit', day.today && 'today'].filter(Boolean).join(' ') || undefined}>
          <i aria-hidden="true" />
          <span aria-hidden="true">{weekday.format(day.date)}</span>
          <span className="visually-hidden">{fullDay.format(day.date)}: {day.learned ? 'تعلّمت' : day.today ? 'لم تبدأ بعد' : 'لا نشاط'}</span>
        </li>
      ))}
    </ol>
  );
}

const icons = {
  map: 'M21 6h-6l-6 9H3M12 10.5h.01',
  review: 'M20 11a8 8 0 0 0-14.3-4L4 9m0-5v5h5M4 13a8 8 0 0 0 14.3 4L20 15m0 5v-5h-5',
  lab: 'M9 3h6M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.5 15h9',
  goal: 'M5 21V4M5 4h12l-2.5 4L17 12H5',
  book: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 1h13v-3M9 8h6',
  lamp: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.2.8 1.9h6c0-.7.2-1.3.8-1.9A6 6 0 0 0 12 3z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
}
