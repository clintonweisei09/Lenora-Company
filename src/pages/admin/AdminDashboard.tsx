import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection, getDocs, limit, orderBy, query, where,
} from 'firebase/firestore';
import {
  FolderKanban, Wrench, Newspaper, Quote, Users, Briefcase, Mail, Building2,
  FileText, History, ClipboardList, Settings, LayoutTemplate, DatabaseZap, Loader2,
} from 'lucide-react';
import { db, toIsoString } from '@/lib/firebase';
import { adminCount } from '@/lib/admin';
import { seedStarterData } from '@/lib/seedData';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatDate } from '@/lib/utils';

interface RecentActivity {
  id: string;
  user_email: string;
  action: string;
  entity_type: string;
  entity_title: string;
  created_at: string;
}

interface RecentMessage {
  id: string;
  name: string;
  subject: string;
  message: string;
  created_at: string;
}

export function AdminDashboard() {
  const { isAdmin, isEditor } = useAuth();
  const { showToast } = useToast();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [recentMsgs, setRecentMsgs] = useState<RecentMessage[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [newQuotesCount, setNewQuotesCount] = useState(0);
  const [seedConfirmOpen, setSeedConfirmOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedStatus, setSeedStatus] = useState('');

  const loadDashboard = useCallback(() => {
    const publicTables = ['projects', 'properties', 'services', 'blog_posts', 'testimonials', 'team_members', 'careers', 'faq_entries'];
    const adminTables = isAdmin ? ['contact_messages', 'job_applications', 'newsletter_subscribers'] : [];
    const tables = [...publicTables, ...adminTables];

    Promise.all(tables.map((t) => adminCount(t))).then((vals) => {
      const next: Record<string, number> = {};
      tables.forEach((t, i) => { next[t] = vals[i]; });
      setCounts(next);
    });

    if (isAdmin) {
      getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(5)))
        .then((snap) => setRecentMsgs(snap.docs.map((d) => ({
          id: d.id,
          name: d.data().name || '',
          subject: d.data().subject || '',
          message: d.data().message || '',
          created_at: toIsoString(d.data().createdAt),
        }))))
        .catch(() => {});

      getDocs(query(collection(db, 'activity_log'), orderBy('createdAt', 'desc'), limit(6)))
        .then((snap) => setRecentActivity(snap.docs.map((d) => ({
          id: d.id,
          user_email: d.data().user_email || '',
          action: d.data().action || '',
          entity_type: d.data().entity_type || '',
          entity_title: d.data().entity_title || '',
          created_at: toIsoString(d.data().createdAt),
        }))))
        .catch(() => {});

      getDocs(query(collection(db, 'quote_requests'), where('status', '==', 'new'), limit(100)))
        .then((snap) => setNewQuotesCount(snap.size))
        .catch(() => {});
    }
  }, [isAdmin]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedStatus('Checking existing collections...');
    try {
      const result = await seedStarterData((msg) => setSeedStatus(msg));
      setSeedConfirmOpen(false);
      setSeedStatus('');
      if (result.created > 0) {
        const skippedMsg = result.skipped.length > 0 ? ` Skipped existing: ${result.skipped.join(', ')}.` : '';
        showToast(`Loaded ${result.created} sample records.${skippedMsg}`, 'success');
      } else {
        showToast('All collections already contain records — nothing was overwritten.', 'info');
      }
      loadDashboard();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load sample data.';
      showToast(message, 'error');
    } finally {
      setSeeding(false);
      setSeedStatus('');
    }
  };

  const cards = [
    { label: 'Projects', count: counts.projects ?? 0, icon: FolderKanban, to: '/admin/projects', color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Properties', count: counts.properties ?? 0, icon: Building2, to: '/admin/properties', color: 'text-gold-500 bg-gold-500/10' },
    { label: 'Services', count: counts.services ?? 0, icon: Wrench, to: '/admin/services', color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Blog Posts', count: counts.blog_posts ?? 0, icon: Newspaper, to: '/admin/blog', color: 'text-purple-500 bg-purple-500/10' },
    { label: 'Testimonials', count: counts.testimonials ?? 0, icon: Quote, to: '/admin/testimonials', color: 'text-amber-500 bg-amber-500/10' },
    { label: 'Team Members', count: counts.team_members ?? 0, icon: Users, to: '/admin/team', color: 'text-teal-500 bg-teal-500/10' },
    { label: 'Open Roles', count: counts.careers ?? 0, icon: Briefcase, to: '/admin/careers', color: 'text-indigo-500 bg-indigo-500/10' },
    ...(isAdmin ? [
      { label: 'New Quotes', count: newQuotesCount, icon: FileText, to: '/admin/quotes', color: 'text-rose-500 bg-rose-500/10' },
      { label: 'Messages', count: counts.contact_messages ?? 0, icon: Mail, to: '/admin/messages', color: 'text-sky-500 bg-sky-500/10' },
      { label: 'Applications', count: counts.job_applications ?? 0, icon: ClipboardList, to: '/admin/applications', color: 'text-orange-500 bg-orange-500/10' },
    ] : []),
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Overview of your Lenora website content and inquiries.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setSeedConfirmOpen(true)}
              disabled={seeding}
              className="btn-outline !py-2 text-xs disabled:opacity-60"
            >
              {seeding ? <Loader2 size={14} className="animate-spin" /> : <DatabaseZap size={14} />}
              {seeding ? (seedStatus || 'Loading...') : 'Load Sample Data'}
            </button>
          )}
          {isAdmin && (
            <Link to="/admin/settings" className="btn-outline !py-2 text-xs">
              <Settings size={14} /> Site Settings
            </Link>
          )}
          {isEditor && (
            <Link to="/admin/home-sections" className="btn-primary !py-2 text-xs">
              <LayoutTemplate size={14} /> Home Sections
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-5 hover:shadow-lg transition-all hover:-translate-y-0.5"
          >
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.color}`}>
              <c.icon size={20} />
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-navy-950 dark:text-white">{c.count}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.label}</p>
          </Link>
        ))}
      </div>

      {isAdmin && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Recent Messages</h3>
              <Link to="/admin/messages" className="text-sm text-gold-500 hover:text-gold-400">View all</Link>
            </div>
            {recentMsgs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No messages yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-navy-700/50">
                {recentMsgs.map((m) => (
                  <div key={m.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-navy-950 dark:text-white truncate">{m.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{m.subject || m.message}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{formatDate(m.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white flex items-center gap-2">
                <History size={18} className="text-gold-500" /> Recent Activity
              </h3>
              <Link to="/admin/activity" className="text-sm text-gold-500 hover:text-gold-400">View all</Link>
            </div>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No activity recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-navy-700/50">
                {recentActivity.map((a) => (
                  <div key={a.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-navy-950 dark:text-white">
                        <span className="font-medium capitalize">{a.action}</span>{' '}
                        <span className="text-slate-500">{a.entity_type}</span>
                        {a.entity_title ? <span className="text-gold-600 dark:text-gold-400"> "{a.entity_title}"</span> : ''}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{a.user_email}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{formatDate(a.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={seedConfirmOpen}
        title="Load starter sample data?"
        message={
          seeding && seedStatus
            ? seedStatus
            : 'This adds realistic Lenora projects, properties, agents, services, gallery images, blog posts, testimonials, team members, careers, FAQs, and homepage sections. Any collection that already has records will be safely skipped.'
        }
        confirmLabel="Load Sample Data"
        danger={false}
        loading={seeding}
        onConfirm={handleSeed}
        onCancel={() => setSeedConfirmOpen(false)}
      />
    </div>
  );
}
