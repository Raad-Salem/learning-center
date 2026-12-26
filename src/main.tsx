import '@fontsource-variable/readex-pro';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { Home } from './pages/Home.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { Track } from './pages/Track.tsx';

// The editor and highlighter are heavy, so only pages that show code load them.
const LessonPage = lazy(() => import('./pages/Lesson.tsx').then((m) => ({ default: m.LessonPage })));
const Review = lazy(() => import('./pages/Review.tsx').then((m) => ({ default: m.Review })));
const HtmlElements = lazy(() => import('./pages/HtmlElements.tsx').then((m) => ({ default: m.HtmlElements })));
const Verify = import.meta.env.DEV ? lazy(() => import('./pages/Verify.tsx').then((m) => ({ default: m.Verify }))) : undefined;

const isDark = () => (document.documentElement.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';

function ThemeButton() {
  const [dark, setDark] = useState(isDark);
  return (
    <button
      type="button"
      className="plain"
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
      {dark ? 'الوضع الفاتح' : 'الوضع الداكن'}
    </button>
  );
}

function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <title>مركز التعلّم</title>
      <header className="site">
        <Link to="/" className="brand">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M29 9H20L12 23H3" /><circle cx="16" cy="16" r="5" /></svg>
          مركز التعلّم
        </Link>
        <nav aria-label="الصفحات">
          <NavLink to="/" end>المسارات</NavLink>
          <NavLink to="/review">مراجعة</NavLink>
          <NavLink to="/html-elements">عناصر HTML</NavLink>
        </nav>
        <ThemeButton />
      </header>
      <Suspense fallback={<p className="quiet loading" role="status">نحمّل الصفحة…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/t/:track" element={<Track />} />
          <Route path="/t/:track/:lesson" element={<LessonPage />} />
          <Route path="/review" element={<Review />} />
          <Route path="/review/:track" element={<Review />} />
          <Route path="/html-elements" element={<HtmlElements />} />
          {Verify && <Route path="/dev/verify" element={<Verify />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>);
