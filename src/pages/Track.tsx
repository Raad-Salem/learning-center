import { Link, useParams } from 'react-router';
import { findTrack, hoursCount, lessonsCount, minutesCount } from '../lib/catalog.ts';
import { useProgress } from '../lib/progress.ts';
import { LineSign } from './Home.tsx';
import { NotFound } from './NotFound.tsx';

export function Track() {
  const track = findTrack(useParams().track);
  const { done } = useProgress();
  if (!track) return <NotFound />;
  const finished = track.lessons.filter((l) => done[`${track.id}/${l.id}`]).length;
  const next = track.lessons.find((l) => !done[`${track.id}/${l.id}`]);
  const minutes = track.lessons.reduce((sum, l) => sum + l.minutes, 0);
  const before = track.after.map((id) => findTrack(id)!);
  return (
    <main className="track" style={{ '--line': track.color } as React.CSSProperties}>
      <title>{`${track.name} - مركز التعلّم`}</title>
      <LineSign track={track} />
      <h1>{track.tagline}</h1>
      <p>
        {lessonsCount(track.lessons.length)}، والوقت المتوقع مع التمارين: {hoursCount(Math.max(1, Math.round(minutes / 60)))}.
        {before.length > 0 && <> يفضّل قبله: {before.map((t, i) => <span key={t.id}>{i > 0 && ' و'}<Link to={`/t/${t.id}`}>{t.name}</Link></span>)}.</>}
      </p>
      <div className="actions">
        {next && <Link className="button primary" to={`/t/${track.id}/${next.id}`}>{finished ? 'تابع' : 'ابدأ'}: {next.title}</Link>}
        <Link className="button" to={`/review/${track.id}`}>راجع أسئلة المسار</Link>
        {track.id === 'html' && <Link className="button" to="/html-elements">مرجع عناصر HTML</Link>}
      </div>
      <ol className="stops">
        {track.lessons.map((lesson) => (
          <li key={lesson.id} className={done[`${track.id}/${lesson.id}`] ? 'done' : undefined}>
            <Link to={`/t/${track.id}/${lesson.id}`}>
              <strong>{lesson.title}</strong>
              <span>{lesson.summary}</span>
              <small>{minutesCount(lesson.minutes)}{done[`${track.id}/${lesson.id}`] && '، أنهيته'}</small>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
