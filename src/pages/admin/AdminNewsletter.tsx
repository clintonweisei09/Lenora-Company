import { useEffect, useState, useCallback } from 'react';
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Loader2, Mail, Download, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType, toIsoString } from '@/lib/firebase';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { NewsletterSubscriber } from '@/types';
import { formatDate } from '@/lib/utils';

export function AdminNewsletter() {
  const { toast } = useToast();
  const [items, setItems] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc'), limit(500)));
      setItems(snap.docs.map((d) => ({
        id: d.id,
        email: d.data().email || '',
        created_at: toIsoString(d.data().createdAt),
      })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'newsletter_subscribers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const exportCsv = () => {
    const header = 'email,subscribed_at\n';
    const rows = items
      .map((s) => `"${s.email.replace(/"/g, '""')}","${s.created_at}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lenora-newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast('CSV exported', 'success');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'newsletter_subscribers', deleteTarget.id));
      await logActivity('delete', 'newsletter_subscriber', deleteTarget.email);
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast('Subscriber removed', 'success');
      setDeleteTarget(null);
    } catch (e: any) {
      toast(e.message || 'Failed to remove subscriber', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Newsletter Subscribers</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{items.length} total subscribers</p>
        </div>
        {items.length > 0 && (
          <button onClick={exportCsv} className="btn-outline !py-2.5 text-sm">
            <Download size={16} /> Export CSV
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
        ) : items.length === 0 ? (
          <div className="p-16 text-center">
            <Mail size={40} className="mx-auto text-slate-300 dark:text-navy-600" />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No subscribers yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-navy-700/50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Subscribed</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-navy-700/30">
                {items.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-navy-700/20">
                    <td className="px-5 py-3.5 font-medium text-navy-950 dark:text-white">{s.email}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-400">{formatDate(s.created_at)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setDeleteTarget(s)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                        aria-label="Remove subscriber"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Subscriber"
        message={`Remove ${deleteTarget?.email} from the newsletter list?`}
        confirmLabel="Remove"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
