import { Menu } from 'lucide-react';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

export default function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onMenuClick={() => setMobileOpen(true)} />
      <div className="flex">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        <main className="min-h-[calc(100vh-72px)] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="mb-4 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm md:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={18} />
            Menu
          </button>
          {children}
        </main>
      </div>
    </div>
  );
}
