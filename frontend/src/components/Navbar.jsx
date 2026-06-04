import { Hospital, LogOut, Menu, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';
import Badge from './ui/Badge';

export default function Navbar({ onMenuClick }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to={isAuthenticated && user?.role === 'doctor' ? '/doctor/dashboard' : isAuthenticated ? '/patient/dashboard' : '/'} className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-hospital-600 text-white shadow-soft">
            <Hospital size={22} />
          </div>
          <div>
            <div className="brand-font text-xl font-bold tracking-tight text-slate-900">QConnect</div>
            <p className="text-xs text-slate-500">Digital Queue Management</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {onMenuClick ? (
            <button type="button" onClick={onMenuClick} className="inline-flex rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 md:hidden">
              <Menu size={18} />
            </button>
          ) : null}
          {isAuthenticated ? (
            <>
              <Badge tone="blue">{user?.role}</Badge>
              <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 sm:flex">
                <UserRound size={16} />
                <span>{user?.name}</span>
              </div>
              <Button variant="outline" onClick={handleLogout} className="gap-2">
                <LogOut size={16} />
                Logout
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => navigate('/patient/login')}>
                Patient Login
              </Button>
              <Button onClick={() => navigate('/doctor/login')}>Doctor Login</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
