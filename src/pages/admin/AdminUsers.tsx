import { useEffect, useState, useCallback } from 'react';
import {
  collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';
import { Loader2, UserPlus, Trash2, Shield, X, Pencil, CheckCircle2, Ban } from 'lucide-react';
import {
  auth, db, emailToId, handleFirestoreError, OperationType, toIsoString, BOOTSTRAPPED_OWNER_EMAILS,
} from '@/lib/firebase';
import { isValidEmail, cleanString } from '@/lib/validation';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { AdminRole, AdminUser } from '@/types';
import { cn, formatDate } from '@/lib/utils';

const ROLE_STYLES: Record<AdminRole, string> = {
  admin: 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
  editor: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  viewer: 'bg-slate-100 text-slate-600 dark:bg-navy-700/50 dark:text-slate-300',
};

const ROLE_DESC: Record<AdminRole, string> = {
  admin: 'Full access: content, site settings, inbox/PII, staff roles, activity log',
  editor: 'Can manage public content & home sections; no PII or user management',
  viewer: 'Read-only access to public content collections only',
};

export function AdminUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'admin_users'), orderBy('createdAt', 'desc'), limit(100)));
      setUsers(snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        created_at: toIsoString(d.data().createdAt),
      })) as AdminUser[]);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = cleanString(fullName, 120);

    if (!cleanName || !normalizedEmail) {
      setError('Full name and email are required.');
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setError('Please enter a valid Google email address.');
      return;
    }
    if (!auth.currentUser) {
      setError('You must be signed in to add staff members.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const docId = emailToId(normalizedEmail);
      await setDoc(doc(db, 'admin_users', docId), {
        email: normalizedEmail,
        full_name: cleanName,
        role,
        active: true,
        invitedByUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logActivity('create', 'admin_user', `${normalizedEmail} (${role})`);
      toast(`${cleanName} added to staff allowlist`, 'success');
      setShowInvite(false);
      setEmail('');
      setFullName('');
      setRole('editor');
      load();
    } catch (e: any) {
      setError(e.message || 'Failed to add user.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'admin_users', editing.id), {
        full_name: cleanString(editing.full_name, 120) || editing.email,
        role: editing.role,
        active: editing.active,
        updatedAt: serverTimestamp(),
      });
      await logActivity('update', 'admin_user', `${editing.email} (${editing.role}, ${editing.active ? 'active' : 'suspended'})`);
      toast('Staff member updated', 'success');
      setEditing(null);
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to update staff member', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'admin_users', deleteTarget.id));
      await logActivity('delete', 'admin_user', deleteTarget.email);
      toast('Staff access removed', 'success');
      setDeleteTarget(null);
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to remove staff member', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Staff &amp; Roles</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Authorized Google accounts allowed to sign in to this admin portal.
          </p>
        </div>
        <button onClick={() => { setShowInvite(true); setError(''); }} className="btn-primary !py-2.5 text-sm">
          <UserPlus size={16} /> Add Staff Email
        </button>
      </div>

      {/* Role legend */}
      <div className="grid gap-3 md:grid-cols-3">
        {(['admin', 'editor', 'viewer'] as AdminRole[]).map((r) => (
          <div key={r} className="rounded-xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-4">
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase', ROLE_STYLES[r])}>{r}</span>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ROLE_DESC[r]}</p>
          </div>
        ))}
      </div>

      {/* Bootstrapped Owner Banner */}
      <div className="rounded-2xl bg-navy-950 text-white p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Shield size={22} className="text-gold-400" />
          <div>
            <p className="text-sm font-semibold">Primary Owner Accounts</p>
            <p className="text-xs text-slate-300">{BOOTSTRAPPED_OWNER_EMAILS.join(' · ')}</p>
          </div>
        </div>
        <span className="rounded-full bg-gold-400/20 px-3 py-1 text-xs font-semibold text-gold-300 uppercase">Owner · Admin</span>
      </div>

      {/* Allowlist Table */}
      <div className="overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
        ) : users.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            No additional staff members added yet. Add a Google email above to grant access.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-navy-700/50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3.5">Staff Member</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Added</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-navy-700/30">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-navy-700/20">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-navy-950 dark:text-white">{u.full_name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold uppercase', ROLE_STYLES[u.role])}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.active ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={14} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-500">
                          <Ban size={14} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400">{u.created_at ? formatDate(u.created_at) : '—'}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button onClick={() => setEditing({ ...u })} className="rounded-lg p-2 text-slate-500 hover:bg-gold-400/10 hover:text-gold-500" aria-label="Edit user">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeleteTarget(u)} className="rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-500" aria-label="Remove user">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={() => setShowInvite(false)}>
          <form onSubmit={handleInvite} className="w-full max-w-md rounded-2xl bg-white dark:bg-navy-800 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-navy-700 px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Add Staff Email</h3>
              <button type="button" onClick={() => setShowInvite(false)} className="text-slate-400 hover:text-navy-900 dark:hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Full Name *</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Google Email Address *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@gmail.com" className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none">
                  <option value="viewer">Viewer (read-only content)</option>
                  <option value="editor">Editor (manage content)</option>
                  <option value="admin">Admin (full access)</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-400">{ROLE_DESC[role]}</p>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 dark:border-navy-700 px-6 py-4">
              <button type="button" onClick={() => setShowInvite(false)} className="btn-outline !py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary !py-2 text-sm disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : 'Grant Access'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-navy-800 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-navy-700 px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Edit Staff Access</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-navy-900 dark:hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-400">{editing.email}</p>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Full Name</label>
                <input type="text" value={editing.full_name} onChange={(e) => setEditing({ ...editing, full_name: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Role</label>
                <select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as AdminRole })} className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none">
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-navy-800 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="h-4 w-4 accent-gold-400" />
                Active (allow sign-in)
              </label>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 dark:border-navy-700 px-6 py-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline !py-2 text-sm">Cancel</button>
              <button type="button" onClick={handleUpdate} disabled={saving} className="btn-primary !py-2 text-sm disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Staff Access"
        message={`Remove ${deleteTarget?.email} from the staff allowlist? They will immediately lose access.`}
        confirmLabel="Remove"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
