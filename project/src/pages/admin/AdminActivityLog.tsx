import { useEffect, useState } from 'react';
import { Activity, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ActivityEntry {
  id: string;
  user_email: string;
  action: string;
  entity_type: string;
  entity_title: string | null;
  created_at: string;
}

export function AdminActivityLog() {
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      setEntries(data || []);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, []);

  const actionColors: Record<string, string> = {
    create: 'text-emerald-500',
    update: 'text-sky-500',
    delete: 'text-red-500',
    invite: 'text-gold-500',
    update_role: 'text-amber-500',
    remove_user: 'text-red-500',
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white flex items-center gap-2">
          <Activity size={22} className="text-gold-500" /> Activity Log
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Recent actions taken in the admin panel.</p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center">
            <Activity size={40} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">No activity recorded yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-navy-700/50">
            {entries.map((e) => (
              <div key={e.id} className="flex items-start gap-4 p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-navy-700">
                  <Activity size={14} className="text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-navy-950 dark:text-white">
                    <span className={`font-medium ${actionColors[e.action] || 'text-slate-500'}`}>{e.action}</span>
                    {' — '}
                    <span className="text-slate-600 dark:text-slate-300">{e.entity_type.replace(/_/g, ' ')}</span>
                    {e.entity_title && <span className="text-slate-500 dark:text-slate-400"> · {e.entity_title}</span>}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{e.user_email}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(e.created_at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
