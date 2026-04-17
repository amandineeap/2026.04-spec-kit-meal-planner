import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TargetsPage } from './pages/TargetsPage';
import { MealPlanPage } from './pages/MealPlanPage';
import { runMigrations } from './db/migrations';

class ErrorBoundaryState {
  hasError = false;
  message = '';
}

function AppRoutes() {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    runMigrations()
      .then(() => setDbReady(true))
      .catch((e) => {
        console.error('DB init failed', e);
        setDbError(e instanceof Error ? e.message : 'Database initialization failed');
      });
  }, []);

  if (dbError) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="max-w-md text-center p-8">
          <h1 className="text-xl font-bold text-red-900 mb-2">Database Error</h1>
          <p className="text-red-700 text-sm">{dbError}</p>
          <p className="text-red-600 text-xs mt-2">
            This app requires a modern browser with OPFS support (Chrome 119+, Firefox 119+, Safari 17+).
          </p>
        </div>
      </div>
    );
  }

  if (!dbReady) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Initialising database…</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<TargetsPage />} />
      <Route path="/meal-plan" element={<MealPlanPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
