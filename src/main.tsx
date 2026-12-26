import '@fontsource-variable/readex-pro';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/changa';
import './styles/index.css';
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { Icon } from './components/Signs.tsx';
import { daysCount } from './lib/catalog.ts';
import { useProgress } from './lib/progress.ts';
import { streak } from './lib/streak.ts';
import { Home } from './pages/Home.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { Track } from './pages/Track.tsx';

// The editor and highlighter are heavy, so only pages that show code load them.
const LessonPage = lazy(() => import('./pages/Lesson.tsx').then((m) => ({ default: m.LessonPage })));
const Review = lazy(() => import('./pages/Review.tsx').then((m) => ({ default: m.Review })));
const Lab = lazy(() => import('./pages/Lab.tsx').then((m) => ({ default: m.Lab })));
const Challenges = lazy(() => import('./pages/Challenges.tsx').then((m) => ({ default: m.Challenges })));
const Glossary = lazy(() => import('./pages/Glossary.tsx').then((m) => ({ default: m.Glossary })));
const HtmlElements = lazy(() => import('./pages/HtmlElements.tsx').then((m) => ({ default: m.HtmlElements })));
const Verify = import.meta.env.DEV ? lazy(() => import('./pages/Verify.tsx').then((m) => ({ default: m.Verify }))) : undefined;

const isDark = () => (document.documentElement.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';

function ThemeButton() {
  const [dark, setDark] = useState(isDark);
  return (
    <button
      type="button"
      className="plain icon-button"
      aria-label={dark ? 'الوضع الفاتح' : 'الوضع الداكن'}
      title={dark ? 'الوضع الفاتح' : 'الوضع الداكن'}
      onClick={() => {
        const theme = dark ? 'light' : 'dark';
        document.documentElement.dataset.theme = theme;
        try {
          localStorage.setItem('lc:theme', theme);
        } catch {
          // The choice simply lasts for this visit.
        }
        setDark(!dark);
      }}
    >
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
}

function App() {
  const { pathname } = useLocation();
  const inARow = streak(useProgress().days);
  useEffect(() => {
    scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <title>مركز التعلّم</title>
      <a className="skip" href="#content" onClick={(event) => { event.preventDefault(); const main = document.querySelector('main')!; main.tabIndex = -1; main.focus(); }}>انتقل إلى المحتوى</a>
      <header className="site night">
        <Link to="/" className="brand">
          <svg viewBox="0 0 44 32" aria-hidden="true"><path d="M41 6H30L14 26H3" /><circle cx="22" cy="16" r="6.5" /></svg>
          مركز التعلّم
        </Link>
        <nav aria-label="الصفحات">
          <NavLink to="/" end><Icon name="map" />الخريطة</NavLink>
          <NavLink to="/lab"><Icon name="lab" />المختبر</NavLink>
          <NavLink to="/challenges"><Icon name="goal" />تحديات</NavLink>
          <NavLink to="/review"><Icon name="review" />مراجعة</NavLink>
          <NavLink to="/glossary"><Icon name="book" />مصطلحات</NavLink>
        </nav>
        {inARow > 0 && <p className="streak" title="أيام التعلّم على التوالي"><Icon name="lamp" /><span className="visually-hidden">أيام التعلّم على التوالي: </span>{daysCount(inARow)}</p>}
        <ThemeButton />
      </header>
      <Suspense fallback={<p className="quiet loading" role="status">نحمّل الصفحة…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/t/:track" element={<Track />} />
          <Route path="/t/:track/:lesson" element={<LessonPage />} />
          <Route path="/review" element={<Review />} />
          <Route path="/review/:track" element={<Review />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/lab/:engine" element={<Lab />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/challenges/:set" element={<Challenges />} />
          <Route path="/challenges/:set/:number" element={<Challenges />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/html-elements" element={<HtmlElements />} />
          {Verify && <Route path="/dev/verify" element={<Verify />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <footer className="site-end night">
        <p>مركز التعلّم مشروع مفتوح للجميع. وجدت خطأ أو تريد إضافة درس؟ <a href="https://github.com/Raad-Salem/learning-center">افتح المشروع على GitHub</a></p>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>);
