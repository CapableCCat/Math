import { useEffect, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from './store';
import { Shell } from './components/Shell';
import { Dashboard } from './pages/Dashboard';
import { TreePage } from './pages/Tree';
import { NodePage } from './pages/NodePage';
import { DiagnosePage } from './pages/Diagnose';
import { ReviewPage } from './pages/Review';
import { SessionPage } from './pages/Session';
import { MistakesPage } from './pages/Mistakes';
import { StatsPage } from './pages/Stats';
import { SettingsPage } from './pages/Settings';
import { StartPage } from './pages/Start';

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper">
      <div className="text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[3px] bg-ink font-serif text-[18px] text-paper">
          数
        </div>
        <p className="mt-3 text-[11.5px] tracking-[0.22em] text-faint">正在展开知识树…</p>
      </div>
    </div>
  );
}

function Guard({ children }: { children: ReactNode }) {
  const ready = useApp((s) => s.ready);
  const onboarded = useApp((s) => s.data.settings.onboarded);
  const location = useLocation();

  if (!ready) return <Splash />;
  if (!onboarded && location.pathname !== '/start') return <Navigate to="/start" replace />;
  return <>{children}</>;
}

export default function App() {
  const init = useApp((s) => s.init);
  useEffect(() => {
    void init();
  }, [init]);

  return (
    <HashRouter>
      <Routes>
        <Route path="/start" element={<StartPage />} />
        <Route
          element={
            <Guard>
              <Shell />
            </Guard>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/tree" element={<TreePage />} />
          <Route path="/node/:id" element={<NodePage />} />
          <Route path="/diagnose" element={<DiagnosePage />} />
          <Route path="/session" element={<SessionPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/mistakes" element={<MistakesPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
