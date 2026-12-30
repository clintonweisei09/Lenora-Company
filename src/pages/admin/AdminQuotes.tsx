import { useEffect, useState, useCallback } from 'react';
import {
  collection, deleteDoc, doc, getDocs, limit, orderBy, query, updateDoc,
} from 'firebase/firestore';
import {
  Loader2, FileText, Phone, Mail, MapPin, DollarSign, Calendar, Building2,
  Trash2, MessageCircle, X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType, toIsoString } from '@/lib/firebase';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { QuoteRequest, QuoteStatus } from '@/types';
import { formatDate, cn } from '@/lib/utils';

const STATUS_OPTIONS: QuoteStatus[] = ['new', 'contacted', 'quoted', 'awarded', 'declined'];
const STATUS_STYLES: Record<QuoteStatus, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  contacted: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  quoted: 'bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400',
  awarded: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  declined: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
};

export function AdminQuotes() {
  const { toast } = useToast();
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<QuoteRequest | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [deleteTarget, setDeleteTarget] = useState<QuoteRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'quote_requests'), orderBy('createdAt', 'desc'), limit(200)));
      setQuotes(snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        created_at: toIsoString(d.data().createdAt),
      })) as QuoteRequest[]);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'quote_requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: QuoteStatus) => {
    try {
      await updateDoc(doc(db, 'quote_requests', id), { status });
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      if (selected?.id === id) setSelected({ ...selected, status });
      await logActivity('update', 'quote_request', `Status → ${status}`);
      toast(`Status updated to ${status}`, 'success');
    } catch (e: any) {
      toast(e.message || 'Failed to update status', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'quote_requests', deleteTarget.id));
      await logActivity('delete', 'quote_request', deleteTarget.name);
      setQuotes((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      toast('Quote request deleted', 'success');
      setDeleteTarget(null);
    } catch (e: any) {
      toast(e.message || 'Failed to delete quote request', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = filterStatus === 'all' ? quotes : quotes.filter((q) => q.status === filterStatus);
  const newCount = quotes.filter((q) => q.status === 'new').length;
  const whatsappDigits = selected?.phone ? selected.phone.replace(/\D/g, '') : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Quote Requests</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {quotes.length} total{newCount > 0 && <span className="ml-2 text-blue-600 dark:text-blue-400 font-medium">· {newCount} new</span>}
          </p>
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
          <FileText size={40} className="mx-auto text-slate-300 dark:text-navy-600" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No quote requests found.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((q) => (
            <div
              key={q.id}
              onClick={() => setSelected(q)}
              className={cn(
                'cursor-pointer rounded-2xl bg-white dark:bg-navy-800 border p-6 transition-all hover:shadow-md',
                selected?.id === q.id ? 'border-gold-400 ring-2 ring-gold-400/20' : 'border-slate-200 dark:border-navy-700/50'
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-navy-950 dark:text-white truncate">{q.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{q.email}{q.company ? ` · ${q.company}` : ''}</p>
                </div>
                <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize', STATUS_STYLES[q.status])}>
                  {q.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-medium text-gold-600 dark:text-gold-400">{q.project_type}</span>
                {q.budget_range && <span>{q.budget_range}</span>}
                {q.project_location && <span>{q.project_location}</span>}
              </div>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{q.project_description}</p>
              <p className="mt-3 text-xs text-slate-400">{formatDate(q.created_at)}</p>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-navy-800 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">{selected.name}</h3>
                <p className="text-xs text-slate-500">{selected.project_type}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:text-navy-900 dark:hover:text-white"><X size={20} /></button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                <InfoRow icon={Mail} label="Email" value={selected.email} />
                {selected.phone && <InfoRow icon={Phone} label="Phone" value={selected.phone} />}
                {selected.company && <InfoRow icon={Building2} label="Company" value={selected.company} />}
                {selected.project_location && <InfoRow icon={MapPin} label="Location" value={selected.project_location} />}
                {selected.budget_range && <InfoRow icon={DollarSign} label="Budget" value={selected.budget_range} />}
                {selected.timeline && <InfoRow icon={Calendar} label="Timeline" value={selected.timeline} />}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Project Description</p>
                <p className="rounded-xl bg-slate-50 dark:bg-navy-900 p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selected.project_description}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      className={cn(
                        'rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all',
                        selected.status === s ? STATUS_STYLES[s] + ' ring-2 ring-offset-1 ring-gold-400' : 'bg-slate-100 dark:bg-navy-700 text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-navy-700 pt-4">
                <div className="flex flex-wrap gap-2">
                  <a href={`mailto:${selected.email}`} className="btn-primary !py-2 text-xs">
                    <Mail size={14} /> Email Client
                  </a>
                  {whatsappDigits && (
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1da851]"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  )}
                </div>
                <button
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Quote Request"
        message={`Delete the quote request from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={15} className="mt-0.5 text-gold-500 shrink-0" />
      <div>
        <p className="text-[11px] uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-navy-950 dark:text-white font-medium">{value}</p>
      </div>
    </div>
  );
}
