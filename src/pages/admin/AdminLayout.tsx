import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, Wrench, Newspaper, Quote, Users, Briefcase,
  Image as ImageIcon, Mail, LogOut, Menu, X, Home, Building2, FileText,
  History, Shield, Settings, LayoutTemplate, UserCheck, Tag, HelpCircle,
  ClipboardList, Newspaper as NewsletterIcon,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Logo } from '@/components/layout/Logo';
import { BackButton } from '@/components/ui/BackButton';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
  editorOnly?: boolean;
  group: string;
}

const NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },

  { to: '/admin/settings', label: 'Site Settings', icon: Settings, adminOnly: true, group: 'Site' },
  { to: '/admin/home-sections', label: 'Home Sections', icon: LayoutTemplate, editorOnly: true, group: 'Site' },

  { to: '/admin/projects', label: 'Projects', icon: FolderKanban, group: 'Content' },
  { to: '/admin/properties', label: 'Properties', icon: Building2, group: 'Content' },
  { to: '/admin/agents', label: 'Agents', icon: UserCheck, group: 'Content' },
  { to: '/admin/services', label: 'Services', icon: Wrench, group: 'Content' },
  { to: '/admin/categories', label: 'Categories', icon: Tag, group: 'Content' },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon, group: 'Content' },
  { to: '/admin/blog', label: 'Blog', icon: Newspaper, group: 'Content' },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Quote, group: 'Content' },
  { to: '/admin/team', label: 'Team', icon: Users, group: 'Content' },
  { to: '/admin/careers', label: 'Careers', icon: Briefcase, group: 'Content' },
  { to: '/admin/faq', label: 'FAQ', icon: HelpCircle, group: 'Content' },

  { to: '/admin/quotes', label: 'Quotes', icon: FileText, adminOnly: true, group: 'Inbox' },
  { to: '/admin/messages', label: 'Messages', icon: Mail, adminOnly: true, group: 'Inbox' },
  { to: '/admin/applications', label: 'Applications', icon: ClipboardList, adminOnly: true, group: 'Inbox' },
  { to: '/admin/newsletter', label: 'Newsletter', icon: NewsletterIcon, adminOnly: true, group: 'Inbox' },

  { to: '/admin/users', label: 'Staff & Roles', icon: Shield, adminOnly: true, group: 'System' },
  { to: '/admin/activity', label: 'Activity Log', icon: History, adminOnly: true, group: 'System' },
];

const ROLE_STYLES: Record<string, string> = {
  admin: 'bg-gold-400/20 text-gold-300',
  editor: 'bg-blue-500/20 text-blue-300',
  viewer: 'bg-slate-500/20 text-slate-300',
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { user, role, isAdmin, isEditor, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    if (item.editorOnly && !isEditor) return false;
    return true;
  });

  const groups = ['Overview', 'Site', 'Content', 'Inbox', 'System'];

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <div className="min-h-[100dvh] bg-slate-100 dark:bg-navy-950 flex overflow-x-clip">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-[100dvh] w-64 shrink-0 bg-navy-950 text-white flex flex-col transition-transform duration-300 border-r border-white/10',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10 shrink-0">
          <Logo showTagline={false} />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white" aria-label="Close sidebar">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {groups.map((group) => {
            const items = visibleNav.filter((i) => i.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  {group}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const active = item.to === '/admin' ? pathname === '/admin' : pathname.startsWith(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors',
                          active ? 'bg-gold-400 text-navy-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        )}
                      >
                        <item.icon size={17} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-1 shrink-0">
          {user && (
            <div className="px-3 py-2 mb-1">
              <p className="text-xs text-slate-300 truncate">{user.email}</p>
              {role && (
                <span className={cn('mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', ROLE_STYLES[role])}>
                  {role}
                </span>
              )}
            </div>
          )}
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white">
            <Home size={17} /> View Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 sm:gap-4 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-navy-800 px-3.5 sm:px-5">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden rounded-lg p-1.5 text-navy-800 dark:text-white hover:bg-slate-100 dark:hover:bg-navy-800" aria-label="Open menu">
            <Menu size={22} />
          </button>
          {pathname !== '/admin' && (
            <BackButton variant="ghost" fallbackTo="/admin" label="Back" className="!px-2 !py-1 text-xs sm:text-sm" />
          )}
          <h1 className="font-display text-base sm:text-lg font-semibold text-navy-950 dark:text-white truncate">Lenora Company Admin</h1>
          {role && (
            <span className="ml-auto shrink-0 rounded-full bg-gold-400/15 px-3 py-1 text-xs font-semibold capitalize text-gold-600 dark:text-gold-400">
              {role}
            </span>
          )}
        </header>
        <main className="flex-1 min-w-0 p-4 sm:p-8">{children}</main>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-navy-950/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}
