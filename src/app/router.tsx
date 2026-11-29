import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './AppShell';
import { ErrorBoundary } from './ErrorBoundary';
import { Skeleton } from '../design/primitives';

const Home = lazy(() => import('../features/home/Home').then((m) => ({ default: m.Home })));
const Study = lazy(() => import('../features/study/Study').then((m) => ({ default: m.Study })));
const Notes = lazy(() => import('../features/notes/Notes').then((m) => ({ default: m.Notes })));
const Focus = lazy(() => import('../features/focus/Focus').then((m) => ({ default: m.Focus })));
const Planner = lazy(() => import('../features/planner/Planner').then((m) => ({ default: m.Planner })));
const AIHub = lazy(() => import('../features/ai/AIHub').then((m) => ({ default: m.AIHub })));
const Progress = lazy(() => import('../features/progress/Progress').then((m) => ({ default: m.Progress })));
const Settings = lazy(() => import('../features/settings/Settings').then((m) => ({ default: m.Settings })));
const DesignLab = lazy(() => import('../design/DesignLab').then((m) => ({ default: m.DesignLab })));

function PageFallback() {
  return (
    <div className="page page--pad">
      <Skeleton variant="title" width={260} />
      <Skeleton variant="line" width={420} />
      <Skeleton variant="card" />
    </div>
  );
}

export function Router() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<Home />} />
              <Route path="/study" element={<Study />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/focus" element={<Focus />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/ai" element={<AIHub />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/design" element={<DesignLab />} />
              <Route path="*" element={<Home />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </ErrorBoundary>
  );
}
