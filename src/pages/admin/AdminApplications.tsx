import { useEffect, useState, useCallback } from 'react';
import {
  collection, deleteDoc, doc, getDocs, limit, orderBy, query, updateDoc,
} from 'firebase/firestore';
import { Loader2, ClipboardList, ExternalLink, Trash2, Mail, Phone } from 'lucide-react';
import { db, handleFirestoreError, OperationType, toIsoString } from '@/lib/firebase';
import { logActivity } from '@/lib/uploads';
import { isSafeHttpUrl } from '@/lib/validation';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { ApplicationStatus, JobApplication } from '@/types';
import { formatDate, cn } from '@/lib/utils';

const STATUS_OPTIONS: ApplicationStatus[] = ['new', 'reviewing', 'shortlisted', 'rejected'];
const STATUS_STYLES: Record<ApplicationStatus, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  reviewing: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  shortlisted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
};

export function AdminApplications() {
  const { toast } = useToast();
  const [items, setItems] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'job_applications'), orderBy('createdAt', 'desc'), limit(200)));
      setItems(snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        created_at: toIsoString(d.data().createdAt),
      })) as JobApplication[]);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'job_applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (app: JobApplication, status: ApplicationStatus) => {
    try {
      await updateDoc(doc(db, 'job_applications', app.id), { status });
      setItems((prev) => prev.map((x) => (x.id === app.id ? { ...x, status } : x)));
      await logActivity('update', 'job_application', `${app.name} → ${status}`);
      toast(`Status updated to ${status}`, 'success');
    } catch (e: any) {
      toast(e.message || 'Failed to update status', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'job_applications', deleteTarget.id));
      await logActivity('delete', 'job_application', deleteTarget.name);
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast('Application deleted', 'success');
      setDeleteTarget(null);
    } catch (e: any) {
      toast(e.message || 'Failed to delete application', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = filterStatus === 'all' ? items : items.filter((a) => a.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Job Applications</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review candidates who applied via the Careers page.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                filterStatus === s
                  ? 'bg-gold-400 text-navy-950'
                  : 'bg-white dark:bg-navy-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-navy-700 hover:border-gold-400'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-16 text-center">
          <ClipboardList size={40} className="mx-auto text-slate-300 dark:text-navy-600" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No applications yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div key={app.id} className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-navy-950 dark:text-white">{app.name}</h3>
                  <p className="text-sm font-medium text-gold-600 dark:text-gold-400">{app.position}</p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <a href={`mailto:${app.email}`} className="inline-flex items-center gap-1 hover:text-gold-500"><Mail size={12} /> {app.email}</a>
                    {app.phone && <span className="inline-flex items-center gap-1"><Phone size={12} /> {app.phone}</span>}
                    <span>{formatDate(app.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={app.status}
                    onChange={(e) => updateStatus(app, e.target.value as ApplicationStatus)}
                    className={cn('rounded-full px-3 py-1.5 text-xs font-semibold capitalize border-0 cursor-pointer focus:outline-none', STATUS_STYLES[app.status])}
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button
                    onClick={() => setDeleteTarget(app)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Delete application"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {app.cover_letter && (
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap rounded-xl bg-slate-50 dark:bg-navy-900 p-4">
                  {app.cover_letter}
                </p>
              )}

              {app.resume_url && isSafeHttpUrl(app.resume_url) && (
                <a
                  href={app.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline"
                >
                  <ExternalLink size={13} /> Open Resume / CV Link
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Delete the job application from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
