import { Suspense, use, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { Activity, TrackMeta } from '../content/types.ts';
import { isActivity } from '../content/types.ts';
import { findTrack, loadLesson, tracks } from '../lib/catalog.ts';
import { useProgress } from '../lib/progress.ts';
import { LineSign } from './Home.tsx';
import { ActivityBlock } from './Lesson.tsx';
import { NotFound } from './NotFound.tsx';

interface Question {
  key: string;
  lesson: string;
  title: string;
  item: Activity;
}

const ROUND = 10;
const pools = new Map<string, Promise<Question[]>>();

function questionsOf(track: TrackMeta): Promise<Question[]> {
  let pool = pools.get(track.id);
  if (!pool) {
    pool = Promise.all(track.lessons.map((l) => loadLesson(track.id, l.id))).then((lessons) =>
      lessons.flatMap((lesson) =>
        lesson.blocks
          .filter(isActivity)
          .filter((item) => item.type !== 'exercise')
          .map((item) => ({ key: `${track.id}/${lesson.id}#${item.id}`, lesson: lesson.id, title: lesson.title, item })),
      ),
    );
    pools.set(track.id, pool);
  }
  return pool;
}

function Round({ track, onAgain }: { track: TrackMeta; onAgain: () => void }) {
  const all = use(questionsOf(track));
  const { missed } = useProgress();
  // Chosen once per round. Questions missed before come first, then a random mix.
  const [questions] = useState(() =>
    all
      .map((q) => ({ q, rank: (missed[q.key] ?? 0) * 10 + Math.random() }))
      .sort((a, b) => b.rank - a.rank)
      .slice(0, ROUND)
      .map(({ q }) => q),
  );
  const [at, setAt] = useState(0);
  const [first, setFirst] = useState<Record<string, boolean>>({});
  const question = questions[at];

  if (!questions.length) return <p>هذا المسار بلا أسئلة مراجعة حتى الآن.</p>;
  if (!question) {
    const right = questions.filter((q) => first[q.key]);
    const wrong = questions.filter((q) => !first[q.key]);
    return (
      <section>
        <h2>أجبت {right.length} من {questions.length} من أول محاولة</h2>
        {wrong.length > 0 && (
          <>
            <p>هذه الدروس تستحق نظرة ثانية:</p>
            <ul>{[...new Map(wrong.map((q) => [q.lesson, q.title]))].map(([id, title]) => <li key={id}><Link to={`/t/${track.id}/${id}`}>{title}</Link></li>)}</ul>
          </>
        )}
        <div className="actions"><button type="button" className="primary" onClick={onAgain}>جولة جديدة</button></div>
      </section>
    );
  }
  const answered = question.key in first;
  return (
    <section>
      <p className="quiet">السؤال {at + 1} من {questions.length}، من درس <Link to={`/t/${track.id}/${question.lesson}`}>{question.title}</Link></p>
      <ActivityBlock key={question.key} item={question.item} activity={question.key} onAnswer={(right) => setFirst((f) => (question.key in f ? f : { ...f, [question.key]: right }))} />
      <div className="actions">
        <button type="button" className={answered ? 'primary' : undefined} onClick={() => setAt(at + 1)}>{answered ? (at + 1 === questions.length ? 'اعرض النتيجة' : 'السؤال التالي') : 'تخطَّ السؤال'}</button>
      </div>
    </section>
  );
}

export function Review() {
  const { track: id } = useParams();
  const [round, setRound] = useState(0);
  const { missed } = useProgress();
  const weak = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const key of Object.keys(missed)) totals[key.split('/')[0]!] = (totals[key.split('/')[0]!] ?? 0) + 1;
    return totals;
  }, [missed]);

  if (!id) {
    return (
      <main className="track">
        <h1>مراجعة سريعة</h1>
        <p>عشرة أسئلة من المسار الذي تختاره. ما أخطأت فيه سابقًا يظهر أولًا.</p>
        <ul className="lines">
          {tracks.map((track) => (
            <li key={track.id}>
              <Link to={`/review/${track.id}`}>
                <LineSign track={track} />
                <span className="tagline">{track.tagline}</span>
                <span className="quiet">{weak[track.id] ? `أسئلة تحتاج مراجعة: ${weak[track.id]}` : 'لا أخطاء مسجّلة'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    );
  }
  const track = findTrack(id);
  if (!track) return <NotFound />;
  return (
    <main className="track narrow">
      <title>{`مراجعة ${track.name}`}</title>
      <LineSign track={track} />
      <h1>مراجعة {track.name}</h1>
      <Suspense fallback={<p className="quiet" role="status">نجمع الأسئلة…</p>}>
        <Round key={round} track={track} onAgain={() => setRound(round + 1)} />
      </Suspense>
    </main>
  );
}
