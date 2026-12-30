import { useEffect, useState } from 'react';
import { Mail, Phone, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function AdminMessages() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
    setMessages(data || []);
    setLoading(false);
  }

  async function toggleHandled(msg: any) {
    const newVal = !msg.handled;
    await supabase.from('contact_messages').update({ handled: newVal }).eq('id', msg.id);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, handled: newVal } : m)));
    if (selected?.id === msg.id) setSelected({ ...msg, handled: newVal });
  }

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Contact Messages</h2>

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 py-20 text-center">
          <Mail size={32} className="mx-auto text-slate-300 dark:text-navy-600" />
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No messages yet.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden">
            <div className="divide-y divide-slate-100 dark:divide-navy-700/50 max-h-[600px] overflow-y-auto">
              {messages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => setSelected(msg)}
                  className={cn(
                    'flex w-full items-start gap-3 p-4 text-left transition-colors',
                    selected?.id === msg.id ? 'bg-gold-400/10' : 'hover:bg-slate-50 dark:hover:bg-navy-700/20'
                  )}
                >
                  <div className={cn('mt-0.5', msg.handled ? 'text-emerald-500' : 'text-gold-400')}>
                    {msg.handled ? <CheckCircle2 size={18} /> : <Circle size={18} className="fill-current" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-navy-950 dark:text-white text-sm">{msg.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{msg.email}</p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{msg.message}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDateTime(msg.created_at)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Detail */}
          <div className="lg:col-span-7">
            {selected ? (
              <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">{selected.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <a href={`mailto:${selected.email}`} className="flex items-center gap-1.5 hover:text-gold-500"><Mail size={14} /> {selected.email}</a>
                      {selected.phone && <a href={`tel:${selected.phone}`} className="flex items-center gap-1.5 hover:text-gold-500"><Phone size={14} /> {selected.phone}</a>}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleHandled(selected)}
                    className={cn(
                      'rounded-full px-4 py-2 text-xs font-semibold transition-colors',
                      selected.handled
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : 'bg-gold-400 text-navy-950 hover:bg-gold-500'
                    )}
                  >
                    {selected.handled ? 'Handled' : 'Mark as handled'}
                  </button>
                </div>
                {selected.subject && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Subject</p>
                    <p className="mt-1 text-sm text-navy-800 dark:text-slate-200">{selected.subject}</p>
                  </div>
                )}
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Message</p>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                </div>
                <p className="mt-6 text-xs text-slate-400">Received {formatDateTime(selected.created_at)}</p>
              </div>
            ) : (
              <div className="flex h-full min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-navy-700">
                <p className="text-sm text-slate-400">Select a message to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
