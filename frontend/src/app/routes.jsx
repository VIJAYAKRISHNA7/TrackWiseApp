import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../layouts/AppShell';
import { AuthPage } from '../pages/Authentication/AuthPage';
import { NotFoundPage } from '../pages/NotFound/NotFoundPage';
import { ModulePage } from '../pages/ModulePage';
import { ROUTES } from '../config/constants';
import { useAuth } from './providers';

// AuthGuard is the centralized insertion point for the selected session strategy.
function AuthGuard({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading" role="status">Loading your workspace…</div>;
  if (!user) return <Navigate to={ROUTES.login} replace />;
  return children;
}
const pages = [
  ['dashboard', 'Dashboard'],
  ['assistant', 'AI Assistant'],
  ['myDay', 'My Day'],
  ['todos', 'Todos'],
  ['habits', 'Habits'],
  ['calendar', 'Calendar & Planner'],
  ['goals', 'Goals'],
  ['progress', 'Progress Tracking'],
  ['aiPlanning', 'AI Planning'],
  ['aiInsights', 'AI Insights'],
  ['notifications', 'Notifications'],
  ['profile', 'Profile'],
  ['settings', 'Settings'],
];

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<AuthPage />} />
      <Route
        element={
          <AuthGuard>
            <AppShell />
          </AuthGuard>
        }
      >
        <Route index element={<Navigate to={ROUTES.dashboard} replace />} />
        {pages.map(([key, title]) => (
          <Route
            key={key}
            path={ROUTES[key]}
            element={<ModulePage moduleKey={key} title={title} />}
          />
        ))}
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
