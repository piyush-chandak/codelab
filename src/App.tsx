import React, { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Playground from './pages/Playground';
import { ToastProvider } from './components/common/Toast';

const Projects = lazy(() => import('./pages/Projects'));

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <HashRouter>
        <Suspense
          fallback={
            <div className="flex h-screen w-screen items-center justify-center bg-[#0b0f17] text-xs text-slate-400">
              Loading...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Playground />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<Playground />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </ToastProvider>
  );
};

export default App;
