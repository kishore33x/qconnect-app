import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './ui/Spinner';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-6 py-4 shadow-soft">
          <Spinner />
          <span className="text-sm font-semibold text-slate-700">Loading session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const fallback = allowedRoles?.includes('doctor') ? '/doctor/login' : '/patient/login';
    return <Navigate to={fallback} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const home = user?.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard';
    return <Navigate to={home} replace />;
  }

  return children;
}
