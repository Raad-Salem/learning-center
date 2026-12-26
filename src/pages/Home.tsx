import { useState } from 'react';
import { Link } from 'react-router';
import { MetroMap } from '../components/MetroMap.tsx';
import { findTrack, inkOn, lessonsCount, routes, tracks } from '../lib/catalog.ts';
import { useProgress } from '../lib/progress.ts';
import type { TrackMeta } from '../content/types.ts';

export function LineSign({ track }: { track: TrackMeta }) {
  return <span className="line-sign" style={{ background: track.color, color: inkOn(track.color) }}>{track.name}</span>;
}

export function Home() {
  const { done, last } = useProgress();
  const [goal, setGoal] = useState<string>();
  const route = routes.find((r) => r.id === goal);
  const listed = route ? route.tracks.map((id) => findTrack(id)!) : tracks;
  const nextOf = (track: TrackMeta) => track.lessons.find((l) => !done[`${track.id}/${l.id}`]);
  const start = route && listed.find(nextOf);
  const [lastTrackId, lastId] = last?.split('/') ?? [];
  const lastTrack = findTrack(lastTrackId);
  // The last opened lesson, or the next one in its track if that one is already finished.
  const resume = lastTrack && (lastTrack.lessons.find((l) => l.id === lastId && !done[last!]) ?? nextOf(lastTrack));

  return (
    <main className="home">
      <div className="intro">
        <h1>كل خط مهارة، وكل محطة درس</h1>
        <p>
          اقرأ شرحًا قصيرًا، ثم اكتب الكود وشغّله هنا في المتصفح. لا تحتاج تثبيت أي برنامج ولا حسابًا.
        </p>
        {resume && (
          <Link className="button primary" to={`/t/${lastTrack.id}/${resume.id}`}>تابع درس: {resume.title}</Link>
        )}
      </div>

      <fieldset className="goals">
        <legend>ما وجهتك؟</legend>
        <label><input type="radio" name="goal" checked={!goal} onChange={() => setGoal(undefined)} /><span>كل الخطوط</span></label>
        {routes.map((r) => (
          <label key={r.id}><input type="radio" name="goal" checked={goal === r.id} onChange={() => setGoal(r.id)} /><span>{r.name}</span></label>
        ))}
      </fieldset>
      {route && (
        <p className="route-note">
          {route.why}{' '}
          {start && <Link to={`/t/${start.id}/${nextOf(start)!.id}`}>ابدأ من {start.name}</Link>}
        </p>
      )}

      <div className="map-sheet"><MetroMap route={route?.tracks} /></div>

      <section aria-label="قائمة المسارات">
        <h2>{route ? 'محطات رحلتك بالترتيب' : 'كل المسارات'}</h2>
        <ol className="lines">
          {listed.map((track) => {
            const finished = track.lessons.filter((l) => done[`${track.id}/${l.id}`]).length;
            return (
              <li key={track.id}>
                <Link to={`/t/${track.id}`}>
                  <LineSign track={track} />
                  <span className="tagline">{track.tagline}</span>
                  <span className="strip" aria-hidden="true" style={{ '--line': track.color } as React.CSSProperties}>
                    {track.lessons.map((l) => <i key={l.id} className={done[`${track.id}/${l.id}`] ? 'done' : undefined} />)}
                  </span>
                  <span className="quiet">{finished ? `أنهيت ${finished} من ${track.lessons.length}` : lessonsCount(track.lessons.length)}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
