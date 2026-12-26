import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import type { LessonMeta, TrackMeta } from '../content/types.ts';
import { daysCount, stationsCount, tracks } from '../lib/catalog.ts';
import { litOn } from '../lib/journey.ts';
import { useProgress } from '../lib/progress.ts';
import { streak } from '../lib/streak.ts';
import { lineColor, WeekLamps } from './Signs.tsx';

/** Shown when a lesson is finished: its station lights up, and the next one is a click away. */
export function Arrival({ track, lesson, next, onClose }: { track: TrackMeta; lesson: LessonMeta; next?: LessonMeta; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const { done, days } = useProgress();
  const left = track.lessons.length - litOn(track, done);
  const inARow = streak(days);
  const onward = tracks.filter((t) => t.after.includes(track.id) && litOn(t, done) < t.lessons.length);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="arrival night" style={lineColor(track)} aria-labelledby="arrival-title" onClose={onClose}>
      <div className="arrival-rail" aria-hidden="true"><i /><i className="now" /><i className={next ? 'next' : undefined} /></div>
      <h2 id="arrival-title">{left ? `أضأت محطة «${lesson.title}»` : `خط ${track.name} مضاء بالكامل`}</h2>
      <p>
        {left ? `بقي ${stationsCount(left)} على خط ${track.name}.` : `أنهيت ${stationsCount(track.lessons.length)}. هذا إنجاز حقيقي.`}
        {inARow > 1 && ` وأنت تتعلّم منذ ${daysCount(inARow)} على التوالي.`}
      </p>
      <WeekLamps />
      <div className="actions">
        {next ? (
          <button type="button" className="primary big" autoFocus onClick={() => navigate(`/t/${track.id}/${next.id}`)}>المحطة التالية: {next.title}</button>
        ) : (
          onward.slice(0, 2).map((t, i) => <Link key={t.id} className={i ? 'button big' : 'button primary big'} to={`/t/${t.id}`}>انتقل إلى خط {t.name}</Link>)
        )}
        <Link className="button big" to="/">شاهد خريطتك</Link>
      </div>
    </dialog>
  );
}
