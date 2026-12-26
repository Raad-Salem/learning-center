import { Suspense, use, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Arrival } from '../components/Arrival.tsx';
import { Markdown } from '../components/Markdown.tsx';
import { FillBlock, OrderBlock, PredictBlock, QuizBlock, SolvedMark } from '../components/Questions.tsx';
import { Bullet, lineColor } from '../components/Signs.tsx';
import { Terminal } from '../components/Terminal.tsx';
import { ExerciseBlock, LiveExample } from '../components/Workbench.tsx';
import type { Activity, Block, TrackMeta } from '../content/types.ts';
import { isActivity } from '../content/types.ts';
import { findTrack, loadLesson, minutesCount } from '../lib/catalog.ts';
import { progress, useProgress } from '../lib/progress.ts';
import { sims } from '../sims/Sims.tsx';
import { NotFound } from './NotFound.tsx';

const noteTitle = { note: 'انتبه', project: 'في المشاريع الحقيقية', warning: 'خطأ شائع' };

export function ActivityBlock({ item, activity, onAnswer }: { item: Activity; activity: string; onAnswer?: (right: boolean) => void }) {
  if (item.type === 'exercise') {
    return item.engine === 'ios' || item.engine === 'shell' ? <Terminal kind={item.engine} setup={item.setup} exercise={item} activity={activity} /> : <ExerciseBlock exercise={item} activity={activity} />;
  }
  return (
    <div className="activity">
      <SolvedMark activity={activity} />
      {item.type === 'quiz' && <QuizBlock item={item} activity={activity} onAnswer={onAnswer} />}
      {item.type === 'predict' && <PredictBlock item={item} activity={activity} onAnswer={onAnswer} />}
      {item.type === 'fill' && <FillBlock item={item} activity={activity} onAnswer={onAnswer} />}
      {item.type === 'order' && <OrderBlock item={item} activity={activity} onAnswer={onAnswer} />}
    </div>
  );
}

function BlockView({ block, lesson }: { block: Block; lesson: string }) {
  if (isActivity(block)) return <ActivityBlock item={block} activity={`${lesson}#${block.id}`} />;
  switch (block.type) {
    case 'prose':
      return <Markdown text={block.md} />;
    case 'live':
      return block.engine === 'ios' || block.engine === 'shell' ? <Terminal kind={block.engine} setup={block.code} /> : <LiveExample engine={block.engine} code={block.code} setup={block.setup} />;
    case 'note':
      return (
        <aside className={`note ${block.kind}`}>
          <h3>{block.title || noteTitle[block.kind]}</h3>
          <Markdown text={block.md} />
        </aside>
      );
    case 'sim': {
      const Sim = sims[block.sim];
      return <Sim />;
    }
  }
}

function LessonBody({ track, id }: { track: TrackMeta; id: string }) {
  const lesson = use(loadLesson(track.id, id));
  const key = `${track.id}/${id}`;
  const { done, solved } = useProgress();
  const navigate = useNavigate();
  const index = track.lessons.findIndex((l) => l.id === id);
  const next = track.lessons[index + 1];
  const previous = track.lessons[index - 1];
  const [arrived, setArrived] = useState(false);
  const solvedCount = lesson.activities.filter((a) => solved[`${key}#${a}`]).length;

  useEffect(() => progress.open(key), [key]);

  return (
    <article>
      <title>{`${lesson.title} - ${track.name}`}</title>
      <header className="station-head night">
        <p className="where"><Bullet track={track} /> <Link to={`/t/${track.id}`}>خط {track.name}</Link> <span>المحطة {index + 1} من {track.lessons.length}</span> <span>{minutesCount(lesson.minutes)}</span></p>
        <h1>{lesson.title}</h1>
        <p className="lead">{lesson.summary}</p>
        <nav className="between" aria-label="المحطات المجاورة">
          {previous ? <Link to={`/t/${track.id}/${previous.id}`} className={done[`${track.id}/${previous.id}`] ? 'lit' : undefined}><span className="visually-hidden">السابقة: </span>{previous.title}</Link> : <span />}
          <strong className={done[key] ? 'lit' : undefined}>{done[key] ? 'محطة مضاءة' : 'أنت هنا'}</strong>
          {next ? <Link to={`/t/${track.id}/${next.id}`} className={done[`${track.id}/${next.id}`] ? 'lit' : undefined}><span className="visually-hidden">التالية: </span>{next.title}</Link> : <span />}
        </nav>
      </header>
      {lesson.blocks.map((block, i) => <BlockView key={`${key}-${i}`} block={block} lesson={key} />)}
      <footer className="lesson-end">
        {lesson.activities.length > 0 && <p>حللت {solvedCount} من {lesson.activities.length} في هذا الدرس.</p>}
        <div className="actions">
          <button
            type="button"
            className="primary big"
            onClick={() => {
              if (done[key]) return navigate(next ? `/t/${track.id}/${next.id}` : `/t/${track.id}`);
              progress.finish(key);
              setArrived(true);
            }}
          >
            {!done[key] ? 'أنهيت الدرس، أضئ المحطة' : next ? `المحطة التالية: ${next.title}` : `عُد إلى خط ${track.name}`}
          </button>
          {done[key] && <button type="button" onClick={() => progress.reopen(key)}>أطفئ المحطة لأعيد الدرس</button>}
        </div>
      </footer>
      {arrived && <Arrival track={track} lesson={lesson} next={next} onClose={() => setArrived(false)} />}
    </article>
  );
}

export function LessonPage() {
  const { track: trackId, lesson = '' } = useParams();
  const track = findTrack(trackId);
  const { done } = useProgress();
  if (!track?.lessons.some((l) => l.id === lesson)) return <NotFound />;
  const stops = (
    <ol className="stops small">
      {track.lessons.map((l) => (
        <li key={l.id} className={done[`${track.id}/${l.id}`] ? 'lit' : undefined}>
          <Link to={`/t/${track.id}/${l.id}`} aria-current={l.id === lesson ? 'page' : undefined}>{l.title}</Link>
        </li>
      ))}
    </ol>
  );
  return (
    <main className="lesson" style={lineColor(track)}>
      <nav aria-label={`محطات خط ${track.name}`}>
        <div className="wide-only">{stops}</div>
        <details key={lesson} className="narrow-only"><summary>كل محطات الخط</summary>{stops}</details>
      </nav>
      <Suspense key={lesson} fallback={<p className="quiet" role="status">نفتح الدرس…</p>}>
        <LessonBody track={track} id={lesson} />
      </Suspense>
    </main>
  );
}
