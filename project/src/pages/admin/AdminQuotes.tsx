import { useEffect, useState } from 'react';
import { FileText, Trash2, Loader2, Mail, Phone, MapPin, Building2, DollarSign, Calendar, MessageCircle, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { logActivity } from '@/lib/uploads';
import type { QuoteRequest, QuoteStatus } from '@/types';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/lib/utils';

const STATUS_OPTIONS: { value: QuoteStatus; label: string; color: string }[] = [
  { value: 'new', label: 'New', color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400' },
  { value: 'contacted', label: 'Contacted', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400' },
  { value: 'quoted', label: 'Quoted', color: 'bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400' },
  { value: 'awarded', label: 'Awarded', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
  { value: 'declined', label: 'Declined', color: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400' },
];

export function AdminQuotes() {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<QuoteRequest | null>(null);
  const [filter, setFilter] = useState<QuoteStatus | 'all'>('all');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from('quote_requests').select('*').order('created_at', { ascending: false });
    setQuotes(data || []);
    setLoading(false);
  }

  async function updateStatus(id: string, status: QuoteStatus) {
    const { error } = await supabase.from('quote_requests').update({ status }).eq('id', id);
    if (error) { alert(error.message); return; }
    await logActivity('update_status', 'quote_requests', status);
    load();
  }

  async function handleDelete(q: QuoteRequest) {
    if (!confirm(`Delete quote request from ${q.name}?`)) return;
    const { error } = await supabase.from('quote_requests').delete().eq('id', q.id);
    if (error) { alert(error.message); return; }
    await logActivity('delete', 'quote_requests', q.email);
    load();
  }

  const filtered = filter === 'all' ? quotes : quotes.filter((q) => q.status === filter);
  const statusBadge = (s: QuoteStatus) => {
    const opt = STATUS_OPTIONS.find((o) => o.value === s);
    return opt ? (
      <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', opt.color)}>{opt.label}</span>
    ) : null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white flex items-center gap-2">
          <FileText size={22} className="text-gold-500" /> Quote Requests
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage incoming project quote requests.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={cn('rounded-lg px-3 py-1.5 text-sm font-medium transition-colors', filter === 'all' ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-700')}
        >
          All ({quotes.length})
        </button>
        {STATUS_OPTIONS.map((opt) => {
          const count = quotes.filter((q) => q.status === opt.value).length;
          return (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={cn('rounded-lg px-3 py-1.5 text-sm font-medium transition-colors', filter === opt.value ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-700')}
            >
              {opt.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <FileText size={40} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">No quote requests {filter !== 'all' ? `with status "${filter}"` : 'yet'}.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-navy-900/50 text-left">
                <tr>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Name</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Project Type</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Budget</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Status</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Date</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-700/50">
                {filtered.map((q) => (
                  <tr
                    key={q.id}
                    className="hover:bg-slate-50 dark:hover:bg-navy-900/30 cursor-pointer"
                    onClick={() => setSelected(q)}
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-navy-950 dark:text-white">{q.name}</div>
                      <div className="text-xs text-slate-400">{q.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">{q.project_type}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">{q.budget_range || '—'}</td>
                    <td className="px-5 py-3.5">{statusBadge(q.status)}</td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">{formatDateTime(q.created_at)}</td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => handleDelete(q)} className="rounded-lg p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-navy-800 p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white">{selected.name}</h3>
                <p className="text-sm text-slate-500">Quote request received {formatDateTime(selected.created_at)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailRow icon={Mail} label="Email" value={selected.email} />
              <DetailRow icon={Phone} label="Phone" value={selected.phone || '—'} />
              <DetailRow icon={Building2} label="Company" value={selected.company || '—'} />
              <DetailRow icon={FileText} label="Project Type" value={selected.project_type} />
              <DetailRow icon={DollarSign} label="Budget" value={selected.budget_range || '—'} />
              <DetailRow icon={Calendar} label="Timeline" value={selected.timeline || '—'} />
              <DetailRow icon={MapPin} label="Location" value={selected.project_location || '—'} />
              <DetailRow icon={MessageCircle} label="Preferred Contact" value={selected.preferred_contact} />
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Project Description</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed rounded-xl bg-slate-50 dark:bg-navy-900/50 p-4">
                {selected.project_description}
              </p>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-navy-800 dark:text-slate-200">Update Status</label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { updateStatus(selected.id, opt.value); setSelected({ ...selected, status: opt.value }); }}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                      selected.status === opt.value ? opt.color + ' ring-2 ring-offset-1 ring-gold-400' : 'bg-slate-100 dark:bg-navy-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-600'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`mailto:${selected.email}`} className="btn-primary text-sm"><Mail size={16} /> Reply via Email</a>
              {selected.phone && (
                <a href={`tel:${selected.phone}`} className="btn-outline text-sm"><Phone size={16} /> Call</a>
              )}
              <a
                href={`https://wa.me/${selected.phone?.replace(/[^0-9]/g, '') || ''}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1da851] transition-colors"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-navy-900/50 p-3">
      <Icon size={16} className="mt-0.5 text-gold-500 shrink-0" />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-sm font-medium text-navy-950 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
