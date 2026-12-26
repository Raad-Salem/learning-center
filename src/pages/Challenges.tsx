import { Suspense, use } from 'react';
import { Link, useParams } from 'react-router';
import { challengesIn, loadSet, sets } from '../lib/challenges.ts';
import { useProgress } from '../lib/progress.ts';
import { ActivityBlock } from './Lesson.tsx';
import { NotFound } from './NotFound.tsx';

const link = (set: string, id: string) => `/challenges/${set}/${id.replace('exercise-', '')}`;

function SetList({ set }: { set: (typeof sets)[number] }) {
  const all = challengesIn(use(loadSet(set.id)));
  const { solved } = useProgress();
  const levels = [...new Set(all.map((c) => c.level))];
  return (
    <section className="challenge-set">
      <h2>{set.name}</h2>
      <p className="quiet">حللت {all.filter((c) => solved[c.key]).length} من {all.length}</p>
      {levels.map((level) => (
        <div key={level}>
          <h3>{level}</h3>
          <ul>
            {all.filter((c) => c.level === level).map(({ key, exercise }) => (
              <li key={key} className={solved[key] ? 'lit' : undefined}>
                <Link to={link(set.id, exercise.id)}>{exercise.title}{solved[key] && <span className="visually-hidden"> (محلول)</span>}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function One({ set, number }: { set: (typeof sets)[number]; number: string }) {
  const all = challengesIn(use(loadSet(set.id)));
  const { solved } = useProgress();
  const at = all.findIndex((c) => c.exercise.id === `exercise-${number}`);
  const challenge = all[at];
  if (!challenge) return <NotFound />;
  const next = all.slice(at + 1).find((c) => !solved[c.key]) ?? all.find((c) => !solved[c.key] && c !== challenge);
  return (
    <main className="track lab challenge">
      <title>{`${challenge.exercise.title} - تحديات ${set.name}`}</title>
      <p className="quiet"><Link to="/challenges">كل التحديات</Link>، {set.name}، {challenge.level}</p>
      <h1>{challenge.exercise.title}</h1>
      <ActivityBlock key={challenge.key} item={challenge.exercise} activity={challenge.key} />
      <div className="actions">
        {next && <Link className={solved[challenge.key] ? 'button primary big' : 'button big'} to={link(set.id, next.exercise.id)}>{solved[challenge.key] ? 'التحدي التالي' : 'جرّب غيره'}: {next.exercise.title}</Link>}
        <Link className="button big" to={`/t/${set.after}`}>راجع دروس {set.name}</Link>
      </div>
    </main>
  );
}

export function Challenges() {
  const { set: id, number } = useParams();
  const set = sets.find((s) => s.id === id);
  const waiting = <p className="quiet loading" role="status">نجهّز التحديات…</p>;
  if (id && !set) return <NotFound />;
  if (set && number) return <Suspense fallback={waiting}><One set={set} number={number} /></Suspense>;
  return (
    <main className="track">
      <title>تحديات - مركز التعلّم</title>
      <h1>تحديات</h1>
      <p className="lead">مهام قصيرة تحلّها بالكود، والموقع يفحص حلك فورًا ويقول لك ما الناقص. ابدأ من «أول خطوة» في أي لغة.</p>
      <Suspense fallback={waiting}>
        <div className="challenge-sets">{(set ? [set] : sets).map((s) => <SetList key={s.id} set={s} />)}</div>
      </Suspense>
    </main>
  );
}
