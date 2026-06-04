import { CalendarDays, Hospital, LayoutDashboard, Stethoscope, UserCircle2, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const baseLinkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
    isActive ? 'bg-hospital-600 text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function Sidebar({ mobileOpen, onClose }) {
  const { user } = useAuth();
  const links =
    user?.role === 'doctor'
      ? [
          { to: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/doctor/queue', label: 'Queue Management', icon: Stethoscope },
        ]
      : [
          { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/patient/book', label: 'Book Appointment', icon: CalendarDays },
          { to: '/patient/history', label: 'History', icon: UserCircle2 },
          { to: '/patient/profile', label: 'Profile', icon: UserCircle2 },
        ];

  const panel = (
    <aside className="h-full w-72 border-r border-slate-200 bg-white/90 p-4 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between md:hidden">
        <span className="brand-font text-lg font-bold text-slate-900">Menu</span>
        <button type="button" onClick={onClose} className="rounded-2xl p-2 text-slate-600 hover:bg-slate-100">
          <X size={18} />
        </button>
      </div>

      <div className="mb-6 flex flex-col items-center border-b border-slate-200 pb-6 pt-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-hospital-600 text-white shadow-soft">
          <Hospital size={32} />
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">QConnect</h1>

        <p className="mt-1 max-w-[11rem] text-sm text-slate-500">Digital Queue Management</p>
      </div>

      <div className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink key={link.to} to={link.to} className={baseLinkClass} onClick={onClose}>
              <Icon size={18} />
              {link.label}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden md:block">{panel}</div>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-950/40 md:hidden">
          <div className="absolute left-0 top-0 h-full w-72">{panel}</div>
          <button type="button" aria-label="Close sidebar" className="absolute inset-0 h-full w-full" onClick={onClose} />
        </div>
      ) : null}
    </>
  );
}
