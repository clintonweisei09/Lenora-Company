import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/layout/Logo';
import { Loader2, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AdminReset() {
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      else setReady(true);
    });
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setDone(true);
    } catch (err: any) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950">
        <Loader2 size={32} className="animate-spin text-gold-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Logo className="text-white text-3xl" goldClassName="text-gold-400" />
        </div>
        <div className="rounded-2xl bg-navy-900/80 border border-navy-800 p-8 backdrop-blur-md">
          {done ? (
            <div className="text-center">
              <CheckCircle2 size={48} className="mx-auto text-emerald-400" />
              <h1 className="mt-4 font-display text-xl font-semibold text-white">Password Updated</h1>
              <p className="mt-2 text-sm text-slate-400">Your password has been reset successfully.</p>
              <Link to="/admin" className="btn-primary mt-6 w-full inline-flex items-center justify-center gap-2">
                Go to Login <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-semibold text-white mb-2">Set New Password</h1>
              <p className="text-sm text-slate-400 mb-6">Enter your new password below.</p>
              <form onSubmit={handleReset} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">New Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-navy-700 bg-navy-950 pl-12 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
                      placeholder="Min 6 characters"
                    />
                  </div>
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Update Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
