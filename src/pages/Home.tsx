import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MetroMap } from '../components/MetroMap.tsx';
import { Bullet, lineColor, Strip, WeekLamps } from '../components/Signs.tsx';
import type { TrackMeta } from '../content/types.ts';
import { daysCount, findTrack, lessonsCount, routes, tracks } from '../lib/catalog.ts';
import { litOn, nextOf, resumeAt, total } from '../lib/journey.ts';
import { useProgress } from '../lib/progress.ts';
import { streak } from '../lib/streak.ts';

const TryIt = lazy(() => import('../components/TryIt.tsx'));

const groups = [
  { title: 'الأساس، ويكفيك لتبدأ', note: 'خمسة خطوط يحتاجها كل من يبني للويب. امشِ فيها بالترتيب، ولا تنتظر أن تتقن خطًا لتنتقل إلى الذي بعده.', ids: ['start', 'html', 'css', 'js', 'git'] },
  { title: 'ثم اختر اتجاهًا واحدًا', note: 'لا أحد يتقنها كلها. خذ ما يشبه العمل الذي تحبه، واترك الباقي بلا ندم.', ids: ['ts', 'react', 'native', 'python', 'sql', 'java', 'ccna'] },
  { title: 'عندما يطلبها مشروعك', note: 'مهارات إضافية، تعرف وقتها عندما تحتاجها.', ids: ['seo', 'perf', 'lb', 'xml'] },
];

const doors = [
  { to: '/t/start/what', title: 'لا أعرف شيئًا عن البرمجة', about: 'ثماني دقائق، وتشغّل أول برنامج لك. بلا تثبيت أي شيء.' },
  { to: '/lab', title: 'أريد أن أجرّب كودًا الآن', about: 'مختبر آمن: اكتب، وشغّل، وشاهد النتيجة وشرح الخطأ بالعربي.' },
  { to: '/challenges', title: 'أعرف الأساسيات وأريد أن أتمرّن', about: 'مهام قصيرة، والموقع يفحص حلك ويقول لك ما الناقص.' },
];

/** The editor is the heaviest part of the site, so it loads when the learner scrolls near it. */
function WhenNear({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: '300px' });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return <div ref={box} className="when-near">{near && <Suspense fallback={<p className="quiet" role="status">نجهّز المحرر…</p>}>{children}</Suspense>}</div>;
}

function LineCard({ track, step }: { track: TrackMeta; step?: number }) {
  const { done } = useProgress();
  const lit = litOn(track, done);
  return (
    <li>
      <Link to={`/t/${track.id}`} className="line-card" style={lineColor(track)}>
        <Bullet track={track} />
        <strong>{step && <span className="visually-hidden">الخطوة {step}: </span>}{track.name}</strong>
        <small>{lit === track.lessons.length ? 'الخط مضاء بالكامل' : lit ? `أضأت ${lit} من ${track.lessons.length}` : lessonsCount(track.lessons.length)}</small>
        <span className="tagline">{track.tagline}</span>
        <Strip track={track} />
      </Link>
    </li>
  );
}

export function Home() {
  const { done, solved, days, last } = useProgress();
  const [goal, setGoal] = useState<string>();
  const route = routes.find((r) => r.id === goal);
  const lit = tracks.reduce((sum, track) => sum + litOn(track, done), 0);
  const resume = resumeAt(done, last);
  const started = lit > 0 || resume;
  const first = tracks[0]!;
  const start = route?.tracks.map((id) => findTrack(id)!).find((track) => nextOf(track, done));
  const inARow = streak(days);

  return (
    <main className="home">
      <section className="hero night">
        <div className="hero-text">
          <h1>أضئ خريطتك، محطة محطة</h1>
          {started ? (
            <p>أضأت {lit} من {total} محطة{inARow > 1 && <>، وأنت تتعلّم منذ {daysCount(inARow)} على التوالي</>}.</p>
          ) : (
            <p>كل خط مهارة، وكل محطة درس قصير: تقرأ، ثم تكتب الكود وتشغّله هنا. تنهي الدرس فتضيء محطته. بلا حساب وبلا تكلفة.</p>
          )}
          <div className="actions">
            {resume ? (
              <Link className="button primary big" to={`/t/${resume.track.id}/${resume.lesson.id}`}>تابع درس: {resume.lesson.title}</Link>
            ) : (
              <Link className="button primary big" to={`/t/${first.id}/${nextOf(first, done)?.id ?? first.lessons[0]!.id}`}>ابدأ من أول محطة</Link>
            )}
            {started ? <Link className="button big" to="/review">اختبر معلوماتك</Link> : <Link className="button big" to="/lab">جرّب كودًا الآن</Link>}
          </div>
        </div>
        <MetroMap route={route?.tracks} />
        <fieldset className="choices goals">
          <legend>إلى أين تريد أن تصل؟</legend>
          <label><input type="radio" name="goal" checked={!goal} onChange={() => setGoal(undefined)} /><span>كل الخطوط</span></label>
          {routes.map((r) => (
            <label key={r.id}><input type="radio" name="goal" checked={goal === r.id} onChange={() => setGoal(r.id)} /><span>{r.name}</span></label>
          ))}
        </fieldset>
      </section>

      {route ? (
        <section className="lines-group" aria-live="polite">
          <h2>رحلتك: {route.name}</h2>
          <p className="quiet">{route.why} {start && <Link to={`/t/${start.id}/${nextOf(start, done)!.id}`}>ابدأ من {start.name}</Link>}</p>
          <ol className="line-cards">{route.tracks.map((id, i) => <LineCard key={id} track={findTrack(id)!} step={i + 1} />)}</ol>
        </section>
      ) : (
        <>
          {started ? (
            <section className="today">
              <div>
                <h2>أسبوعك</h2>
                <p className="quiet">{inARow ? `${daysCount(inARow)} على التوالي. درس واحد اليوم يكفي لتستمر.` : 'حلّ تمرينًا أو أنهِ درسًا ليضيء يومك.'}</p>
              </div>
              <WeekLamps />
              <dl>
                <div><dt>المحطات المضاءة</dt><dd>{lit}</dd></div>
                <div><dt>التمارين والأسئلة المحلولة</dt><dd>{Object.keys(solved).length}</dd></div>
              </dl>
            </section>
          ) : (
            <>
            <section className="doors">
              <h2>من أين تبدأ؟</h2>
              <ul>{doors.map((door) => <li key={door.to}><Link to={door.to}><strong>{door.title}</strong><span>{door.about}</span></Link></li>)}</ul>
            </section>
            <section className="try-it">
              <h2>جرّب قبل أن تركب</h2>
              <p className="quiet">اكتب اسمك مكان «اكتب اسمك هنا»، ثم غيّر <code dir="ltr">gold</code> إلى <code dir="ltr">skyblue</code>. التذكرة تتغيّر أمامك.</p>
              <WhenNear><TryIt /></WhenNear>
            </section>
            </>
          )}
          {groups.map((group) => (
            <section key={group.title} className="lines-group">
              <h2>{group.title}</h2>
              <p className="quiet">{group.note}</p>
              <ul className="line-cards">{group.ids.map((id) => <LineCard key={id} track={findTrack(id)!} />)}</ul>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
