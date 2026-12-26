import { Link, useParams } from 'react-router';
import { Bullet, lineColor, Strip } from '../components/Signs.tsx';
import { findTrack, hoursCount, lessonsCount, minutesCount } from '../lib/catalog.ts';
import { litOn, nextOf } from '../lib/journey.ts';
import { useProgress } from '../lib/progress.ts';
import { NotFound } from './NotFound.tsx';

export function Track() {
  const track = findTrack(useParams().track);
  const { done } = useProgress();
  if (!track) return <NotFound />;
  const lit = litOn(track, done);
  const next = nextOf(track, done);
  const minutes = track.lessons.reduce((sum, l) => sum + l.minutes, 0);
  const before = track.after.map((id) => findTrack(id)!);
  return (
    <main className="track" style={lineColor(track)}>
      <title>{`${track.name} - مركز التعلّم`}</title>
      <header className="line-head night">
        <Bullet track={track} />
        <h1>{track.name}</h1>
        <p className="lead">{track.tagline}</p>
        <p>
          {lessonsCount(track.lessons.length)}، والوقت المتوقع مع التمارين: {hoursCount(Math.max(1, Math.round(minutes / 60)))}.
          {before.length > 0 && <> يفضّل قبله: {before.map((t, i) => <span key={t.id}>{i > 0 && ' و'}<Link to={`/t/${t.id}`}>{t.name}</Link></span>)}.</>}
        </p>
        <div className="actions">
          {next && <Link className="button primary big" to={`/t/${track.id}/${next.id}`}>{lit ? 'تابع' : 'ابدأ'}: {next.title}</Link>}
          <Link className="button big" to={`/review/${track.id}`}>راجع أسئلة الخط</Link>
          {track.id === 'html' && <Link className="button big" to="/html-elements">مرجع عناصر HTML</Link>}
        </div>
        <div className="head-progress">
          <Strip track={track} />
          <p>{lit === track.lessons.length ? 'الخط مضاء بالكامل' : lit ? `أضأت ${lit} من ${track.lessons.length}` : 'أول محطة بانتظارك'}</p>
        </div>
      </header>
      <ol className="stops">
        {track.lessons.map((lesson) => {
          const finished = done[`${track.id}/${lesson.id}`];
          return (
            <li key={lesson.id} className={finished ? 'lit' : lesson === next ? 'next' : undefined}>
              <Link to={`/t/${track.id}/${lesson.id}`}>
                <strong>{lesson.title}</strong>
                <span>{lesson.summary}</span>
                <small>{minutesCount(lesson.minutes)}{finished && '، محطة مضاءة'}</small>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
