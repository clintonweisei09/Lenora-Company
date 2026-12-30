import { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Loader2, History } from 'lucide-react';
import { db, handleFirestoreError, OperationType, toIsoString } from '@/lib/firebase';
import type { ActivityLogEntry } from '@/types';
import { formatDate } from '@/lib/utils';

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  update: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  delete: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
};

export function AdminActivityLog() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(query(collection(db, 'activity_log'), orderBy('createdAt', 'desc'), limit(100)))
      .then((snap) => {
        setEntries(snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          created_at: toIsoString(d.data().createdAt),
        })) as ActivityLogEntry[]);
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'activity_log'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Activity Log</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Append-only audit trail of the last 100 admin and editor actions.</p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
        ) : entries.length === 0 ? (
          <div className="p-16 text-center">
            <History size={40} className="mx-auto text-slate-300 dark:text-navy-600" />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No activity recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-navy-700/50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Details</th>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-navy-700/30">
                {entries.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-navy-700/20">
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ACTION_COLORS[e.action] || 'bg-slate-100 text-slate-600'}`}>
                        {e.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-navy-950 dark:text-white">{e.entity_type}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 max-w-xs truncate">{e.entity_title || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{e.user_email}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">{formatDate(e.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
