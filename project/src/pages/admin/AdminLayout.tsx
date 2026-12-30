import { type ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, Home, Wrench, FileText, Star,
  Users, Briefcase, Image, Mail, LogOut, Menu, X, ExternalLink, Activity, ClipboardList,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/layout/Logo';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/properties', label: 'Properties', icon: Home },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/blog', label: 'Blog Posts', icon: FileText },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { to: '/admin/team', label: 'Team Members', icon: Users },
  { to: '/admin/careers', label: 'Careers', icon: Briefcase },
  { to: '/admin/gallery', label: 'Gallery', icon: Image },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/quotes', label: 'Quote Requests', icon: ClipboardList },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/activity', label: 'Activity Log', icon: Activity },
];

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  const isActive = (to: string, end?: boolean) =>
    end ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-navy-950 text-slate-300 flex flex-col transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-5 border-b border-navy-800">
          <Link to="/admin"><Logo className="text-white" goldClassName="text-gold-400" /></Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive(to, end)
                  ? 'bg-gold-400 text-navy-950'
                  : 'text-slate-400 hover:text-white hover:bg-navy-800'
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-navy-800 space-y-1">
          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-navy-800 transition-colors"
          >
            <ExternalLink size={18} /> View Website
          </Link>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 dark:border-navy-800 bg-white/90 dark:bg-navy-950/90 backdrop-blur px-5 py-3.5">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-navy-800 dark:text-slate-200">
            <Menu size={22} />
          </button>
          <h1 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Admin Panel</h1>
        </header>
        <div className="p-5 lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
