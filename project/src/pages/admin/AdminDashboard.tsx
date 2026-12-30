import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, FileText, Star, Users, Briefcase, Mail, Image as ImageIcon, TrendingUp, ArrowRight, ClipboardList } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Reveal } from '@/components/ui/Reveal';

export function AdminDashboard() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [ongoingCount, setOngoingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const tables = ['projects', 'services', 'blog_posts', 'testimonials', 'team_members', 'careers', 'gallery_items', 'contact_messages', 'quote_requests'];
      const results = await Promise.all(
        tables.map((t) => supabase.from(t).select('*', { count: 'exact', head: true }))
      );
      const c: Record<string, number> = {};
      tables.forEach((t, i) => { c[t] = results[i].count || 0; });
      setCounts(c);

      const { data: msgs } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      setRecentMessages(msgs || []);

      const { data: activity } = await supabase
        .from('activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      setRecentActivity(activity || []);

      const { count } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'ongoing');
      setOngoingCount(count || 0);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Projects', count: counts.projects || 0, icon: FolderKanban, to: '/admin/projects', color: 'text-gold-500' },
    { label: 'Blog Posts', count: counts.blog_posts || 0, icon: FileText, to: '/admin/blog', color: 'text-sky-500' },
    { label: 'Testimonials', count: counts.testimonials || 0, icon: Star, to: '/admin/testimonials', color: 'text-amber-500' },
    { label: 'Team Members', count: counts.team_members || 0, icon: Users, to: '/admin/team', color: 'text-emerald-500' },
    { label: 'Job Listings', count: counts.careers || 0, icon: Briefcase, to: '/admin/careers', color: 'text-purple-500' },
    { label: 'Gallery Items', count: counts.gallery_items || 0, icon: ImageIcon, to: '/admin/gallery', color: 'text-pink-500' },
    { label: 'Messages', count: counts.contact_messages || 0, icon: Mail, to: '/admin/messages', color: 'text-red-500' },
    { label: 'Quote Requests', count: counts.quote_requests || 0, icon: ClipboardList, to: '/admin/quotes', color: 'text-teal-500' },
    { label: 'Services', count: counts.services || 0, icon: TrendingUp, to: '/admin/services', color: 'text-indigo-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Welcome back</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's an overview of your website content.</p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => (
          <Reveal key={card.label} delay={i * 50}>
            <Link
              to={card.to}
              className="group block rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <card.icon size={24} className={card.color} />
                <ArrowRight size={18} className="text-slate-300 group-hover:text-gold-500 group-hover:translate-x-1 transition-all" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-navy-950 dark:text-white">
                {loading ? '—' : card.count}
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* Ongoing projects highlight */}
      <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-navy-950 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Ongoing Projects</p>
            <div className="mt-1 font-display text-4xl font-bold text-gold-400">{ongoingCount}</div>
          </div>
          <TrendingUp size={32} className="text-gold-400/50" />
        </div>
        <Link to="/admin/projects" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-gold-400 hover:text-gold-300">
          Manage projects <ArrowRight size={15} />
        </Link>
      </div>

      {/* Recent messages */}
      <div>
        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white mb-4">Recent Messages</h3>
        <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden">
          {recentMessages.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">No messages yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-navy-700/50">
              {recentMessages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-4 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400/10 text-gold-500">
                    <Mail size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-navy-950 dark:text-white text-sm">{msg.name}</p>
                      {!msg.handled && <span className="h-2 w-2 rounded-full bg-gold-400" />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{msg.email}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-1">{msg.message}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link to="/admin/messages" className="block p-4 text-center text-sm font-medium text-gold-500 hover:text-gold-400 border-t border-slate-100 dark:border-navy-700/50">
            View all messages
          </Link>
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white mb-4">Recent Activity</h3>
        <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden">
          {recentActivity.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">No activity yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-navy-700/50">
              {recentActivity.map((a) => (
                <div key={a.id} className="flex items-center gap-4 p-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-navy-700 text-xs font-bold text-slate-400 uppercase">
                    {a.action[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-navy-950 dark:text-white">{a.action} {a.entity_type.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-slate-400">{a.user_email}{a.entity_title ? ` · ${a.entity_title}` : ''}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{new Date(a.created_at).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
          <Link to="/admin/activity" className="block p-4 text-center text-sm font-medium text-gold-500 hover:text-gold-400 border-t border-slate-100 dark:border-navy-700/50">
            View all activity
          </Link>
        </div>
      </div>
    </div>
  );
}
