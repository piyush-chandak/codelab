import React, { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Playground from './pages/Playground';

const Projects = lazy(() => import('./pages/Projects'));

export const App: React.FC = () => {
  return (
    <HashRouter>
      <Suspense
        fallback={
          <div className="flex h-screen w-screen items-center justify-center bg-[#0d1117] text-xs text-[#8b949e]">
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
  );
};

export default App;
