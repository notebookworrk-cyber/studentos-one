import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { TopBar } from './TopBar';
import { CommandPalette } from './CommandPalette';
import { QuickCapture } from './QuickCapture';
import { Toasts } from './Toasts';
import { Skeleton } from '../design/primitives';
import { applyAccent } from '../design/accents';
import { bootstrap } from '../data/bootstrap';
import { useUI } from '../state/ui';
import { useProfile } from '../state/profile';
import './shell.css';

export function AppShell() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const theme = useUI((state) => state.theme);
  const accent = useUI((state) => state.accent);
  const reduceMotion = useUI((state) => state.reduceMotion);
  const compact = useUI((state) => state.compact);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    bootstrap()
      .then(({ profile, preferences }) => {
        if (!active) return;
        useProfile.getState().setProfile(profile);
        useUI.getState().applyPreferences(preferences);
        setReady(true);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not open your workspace.');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (query.matches ? 'dark' : 'light') : theme;
      root.setAttribute('data-theme', resolved);
      root.setAttribute('data-reduce-motion', String(reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches));
      root.setAttribute('data-compact', String(compact));
      applyAccent(root, accent, resolved);
    };
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [theme, accent, reduceMotion, compact]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === 'k') { event.preventDefault(); useUI.getState().setPaletteOpen(!useUI.getState().paletteOpen); }
      if (key === 'n' && event.shiftKey) { event.preventDefault(); useUI.getState().setQuickCaptureOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.querySelector('.app__main')?.scrollTo({ top: 0 });
  }, [location.pathname]);

  if (error) {
    return <div className="boot-error"><strong>Could not open StudentOS.</strong><span>{error}</span></div>;
  }

  if (!ready) {
    return (
      <div className="boot-screen">
        <span className="boot-mark">S</span>
        <Skeleton variant="title" width={220} />
        <Skeleton variant="line" width={320} />
        <Skeleton variant="card" width={420} />
      </div>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="app">
        <Sidebar />
        <main className="app__main" id="main-content">
          <TopBar />
          <div className="app__content" key={location.pathname}>
            <Outlet />
          </div>
        </main>
        <MobileNav />
      </div>
      <CommandPalette />
      <QuickCapture />
      <Toasts />
    </>
  );
}
