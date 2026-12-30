import { useEffect, useState, useCallback } from 'react';
import {
  collection, deleteDoc, doc, getDocs, limit, orderBy, query, updateDoc,
} from 'firebase/firestore';
import { Loader2, Mail, Check, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType, toIsoString } from '@/lib/firebase';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { ContactMessage } from '@/types';
import { formatDate } from '@/lib/utils';

export function AdminMessages() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(200)));
      setMessages(snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        created_at: toIsoString(d.data().createdAt),
      })) as ContactMessage[]);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'contact_messages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleHandled = async (msg: ContactMessage) => {
    try {
      const newVal = !msg.handled;
      await updateDoc(doc(db, 'contact_messages', msg.id), { handled: newVal });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, handled: newVal } : m)));
      await logActivity('update', 'contact_message', `${msg.name} (${newVal ? 'handled' : 'pending'})`);
      toast(newVal ? 'Marked as handled' : 'Marked as pending', 'success');
    } catch (e: any) {
      toast(e.message || 'Failed to update message', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'contact_messages', deleteTarget.id));
      await logActivity('delete', 'contact_message', deleteTarget.name);
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      toast('Message deleted', 'success');
      setDeleteTarget(null);
    } catch (e: any) {
      toast(e.message || 'Failed to delete message', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Contact Messages</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Inbound inquiries submitted from the Contact page.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-16 text-center">
          <Mail size={40} className="mx-auto text-slate-300 dark:text-navy-600" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No messages yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-navy-950 dark:text-white">{msg.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    <a href={`mailto:${msg.email}`} className="hover:text-gold-500">{msg.email}</a>
                    {msg.phone && <> · {msg.phone}</>}
                  </p>
                  {msg.subject && <p className="mt-1 text-sm font-medium text-gold-600 dark:text-gold-400">{msg.subject}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 mr-1">{formatDate(msg.created_at)}</span>
                  <button
                    onClick={() => toggleHandled(msg)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      msg.handled
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                    }`}
                  >
                    <Check size={13} /> {msg.handled ? 'Handled' : 'Pending'}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(msg)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Delete message"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        message={`Delete the message from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
