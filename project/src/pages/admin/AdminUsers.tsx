import { useEffect, useState } from 'react';
import { UserPlus, Trash2, Loader2, Shield, Eye, Pencil, X, Users as UsersIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { logActivity } from '@/lib/uploads';
import type { AdminUser } from '@/types';
import { cn } from '@/lib/utils';

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'editor' | 'viewer'>('editor');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<string>('');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from('admin_users').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
    setLoading(false);
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail || !invitePassword) { setError('Email and password are required.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: inviteEmail,
        password: invitePassword,
        email_confirm: true,
        user_metadata: { full_name: inviteName },
      });
      if (authError) throw authError;
      if (authData.user) {
        const { error: dbError } = await supabase.from('admin_users').insert({
          user_id: authData.user.id,
          email: inviteEmail,
          full_name: inviteName || inviteEmail,
          role: inviteRole,
        });
        if (dbError) throw dbError;
        await logActivity('invite', 'admin_users', inviteEmail);
      }
      setShowInvite(false);
      setInviteEmail(''); setInvitePassword(''); setInviteName(''); setInviteRole('editor');
      load();
    } catch (err: any) {
      setError(err.message || 'Failed to create user. Note: this requires the service role key. You may need to create the user in Supabase dashboard first.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateRole(userId: string | null, name: string, email: string) {
    const role = editRole as 'admin' | 'editor' | 'viewer';
    const { error } = await supabase.from('admin_users').update({ role }).eq('id', editingId!);
    if (error) { alert(error.message); return; }
    await logActivity('update_role', 'admin_users', email);
    setEditingId(null);
    load();
  }

  async function handleDelete(user: AdminUser) {
    if (!confirm(`Remove ${user.email}? This removes their admin access. Their auth account remains.`)) return;
    const { error } = await supabase.from('admin_users').delete().eq('id', user.id);
    if (error) { alert(error.message); return; }
    await logActivity('remove_user', 'admin_users', user.email);
    load();
  }

  const roleBadge = (role: string) => {
    const styles: Record<string, string> = {
      admin: 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
      editor: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
      viewer: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400',
    };
    const icons: Record<string, typeof Shield> = { admin: Shield, editor: Pencil, viewer: Eye };
    const Icon = icons[role] || Eye;
    return (
      <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', styles[role] || styles.viewer)}>
        <Icon size={12} /> {role}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white flex items-center gap-2">
            <UsersIcon size={22} className="text-gold-500" /> User Management
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage who can access the admin panel and their roles.</p>
        </div>
        <button onClick={() => setShowInvite(true)} className="btn-primary">
          <UserPlus size={18} /> Add User
        </button>
      </div>

      {/* Users table */}
      <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center">
            <UsersIcon size={40} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">No admin users yet. Add your first user to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-navy-900/50 text-left">
                <tr>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Name</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Email</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Role</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400">Added</th>
                  <th className="px-5 py-3 font-medium text-slate-600 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-700/50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-navy-900/30">
                    <td className="px-5 py-3.5 font-medium text-navy-950 dark:text-white">{u.full_name}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="px-5 py-3.5">
                      {editingId === u.id ? (
                        <select value={editRole} onChange={(e) => setEditRole(e.target.value)} className="rounded-lg border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-2 py-1 text-sm">
                          <option value="admin">Admin</option>
                          <option value="editor">Editor</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      ) : roleBadge(u.role)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                    <td className="px-5 py-3.5 text-right">
                      {editingId === u.id ? (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleUpdateRole(u.user_id, u.full_name, u.email)} className="rounded-lg bg-gold-400 px-3 py-1 text-xs font-medium text-navy-950 hover:bg-gold-300">Save</button>
                          <button onClick={() => setEditingId(null)} className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600"><X size={16} /></button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setEditingId(u.id); setEditRole(u.role); }} className="rounded-lg p-1.5 text-slate-400 hover:text-gold-500"><Pencil size={15} /></button>
                          <button onClick={() => handleDelete(u)} className="rounded-lg p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={15} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Role legend */}
      <div className="rounded-xl bg-slate-50 dark:bg-navy-900/30 p-5 border border-slate-200 dark:border-navy-700/50">
        <h3 className="text-sm font-semibold text-navy-950 dark:text-white mb-3">Role Permissions</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <Shield size={16} className="mt-0.5 text-gold-500 shrink-0" />
            <div><p className="text-xs font-medium text-navy-800 dark:text-slate-200">Admin</p><p className="text-xs text-slate-400">Full access — manage users, content, settings</p></div>
          </div>
          <div className="flex items-start gap-2">
            <Pencil size={16} className="mt-0.5 text-sky-500 shrink-0" />
            <div><p className="text-xs font-medium text-navy-800 dark:text-slate-200">Editor</p><p className="text-xs text-slate-400">Create, edit, delete content — no user management</p></div>
          </div>
          <div className="flex items-start gap-2">
            <Eye size={16} className="mt-0.5 text-slate-400 shrink-0" />
            <div><p className="text-xs font-medium text-navy-800 dark:text-slate-200">Viewer</p><p className="text-xs text-slate-400">Read-only access to the admin panel</p></div>
          </div>
        </div>
      </div>

      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4" onClick={() => setShowInvite(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-navy-800 p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Add New User</h3>
              <button onClick={() => setShowInvite(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Full Name</label>
                <input type="text" value={inviteName} onChange={(e) => setInviteName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm focus:border-gold-400 focus:outline-none"
                  placeholder="Jane Doe" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Email *</label>
                <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required
                  className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm focus:border-gold-400 focus:outline-none"
                  placeholder="jane@lenora.co.ke" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Temporary Password *</label>
                <input type="password" value={invitePassword} onChange={(e) => setInvitePassword(e.target.value)} required
                  className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm focus:border-gold-400 focus:outline-none"
                  placeholder="Min 8 characters" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Role</label>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm focus:border-gold-400 focus:outline-none">
                  <option value="admin">Admin — Full access</option>
                  <option value="editor">Editor — Content only</option>
                  <option value="viewer">Viewer — Read only</option>
                </select>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Create User'}
              </button>
              <p className="text-xs text-slate-400 text-center">
                The user can sign in with this email and password immediately.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
