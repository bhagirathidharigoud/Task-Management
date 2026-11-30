import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

const AppLayout = lazy(() => import('./components/AppLayout.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const TasksPage = lazy(() => import('./pages/TasksPage.jsx'));
const BoardPage = lazy(() => import('./pages/BoardPage.jsx'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.jsx'));
const CalendarPage = lazy(() => import('./pages/CalendarPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loading"><div className="loading-flower">✿</div><span>Opening your space…</span></div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return <Suspense fallback={<div className="screen-loading"><div className="loading-flower">✿</div><span>Opening your space…</span></div>}><Routes>
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route element={<Protected><AppLayout /></Protected>}>
      <Route index element={<Dashboard />} />
      <Route path="tasks" element={<TasksPage scope="all" />} />
      <Route path="today" element={<TasksPage scope="today" />} />
      <Route path="upcoming" element={<TasksPage scope="upcoming" />} />
      <Route path="board" element={<BoardPage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="calendar" element={<CalendarPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense>;
}
