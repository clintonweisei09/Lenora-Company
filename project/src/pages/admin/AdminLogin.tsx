import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/layout/Logo';
import { Loader2, Lock, Mail, ArrowLeft, KeyRound, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

type Mode = 'login' | 'forgot' | 'reset';

export function AdminLogin() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please enter email and password.'); return; }
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) { setError('Please enter your email.'); return; }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/admin/reset`,
      });
      if (error) throw error;
      setMessage('A password reset link has been sent to your email. Check your inbox and click the link to set a new password.');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail || !otp || !newPassword) {
      setError('Please fill in all fields.'); return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.'); return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: resetEmail,
        token: otp,
        type: 'recovery',
      });
      if (verifyError) throw verifyError;

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;

      setMessage('Password updated successfully! You can now sign in with your new password.');
      setMode('login');
      setPassword('');
      setOtp('');
      setNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    if (!resetEmail) { setError('Please enter your email first.'); return; }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail);
      if (error) throw error;
      setMessage('A 6-digit recovery code has been sent to your email. Enter it below with your new password.');
    } catch (err: any) {
      setError(err.message || 'Failed to send code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Logo className="text-white text-3xl" goldClassName="text-gold-400" />
          <p className="mt-2 text-sm text-slate-400">Admin Panel Access</p>
        </div>
        <div className="rounded-2xl bg-navy-900/80 border border-navy-800 p-8 backdrop-blur-md">
          {mode === 'login' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-white mb-2">Admin Panel</h1>
              <p className="text-sm text-slate-400 mb-6">Sign in to manage your website content.</p>
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-navy-700 bg-navy-950 pl-12 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
                      placeholder="admin@lenora.co.ke"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-navy-700 bg-navy-950 pl-12 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Sign In'}
                </button>
              </form>
              <button
                onClick={() => { setMode('forgot'); setError(''); setMessage(''); }}
                className="mt-4 w-full text-center text-sm text-slate-400 hover:text-gold-400 transition-colors"
              >
                Forgot password?
              </button>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-white mb-2">Reset Password</h1>
              <p className="text-sm text-slate-400 mb-6">Enter your email to receive a recovery code.</p>
              <form onSubmit={handleForgotPassword} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full rounded-xl border border-navy-700 bg-navy-950 pl-12 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
                      placeholder="admin@lenora.co.ke"
                    />
                  </div>
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                {message && <p className="text-sm text-emerald-400">{message}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Send Reset Link'}
                </button>
              </form>

              <div className="mt-5 pt-5 border-t border-navy-800">
                <p className="text-sm text-slate-400 mb-3">Prefer to use a verification code?</p>
                <button
                  onClick={() => { setMode('reset'); setError(''); setMessage(''); }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-navy-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-gold-400 hover:text-gold-400 transition-colors"
                >
                  <KeyRound size={16} /> Reset with OTP Code
                </button>
              </div>
            </>
          )}

          {mode === 'reset' && (
            <>
              <h1 className="font-display text-2xl font-semibold text-white mb-2">Reset with Code</h1>
              <p className="text-sm text-slate-400 mb-6">Enter your email, the code we sent you, and a new password.</p>
              <form onSubmit={handleOtpReset} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full rounded-xl border border-navy-700 bg-navy-950 pl-12 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
                      placeholder="admin@lenora.co.ke"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium text-slate-300">Verification Code</label>
                    <button type="button" onClick={sendOtp} disabled={loading} className="text-xs font-medium text-gold-400 hover:text-gold-300 disabled:opacity-60">
                      {loading ? 'Sending...' : 'Send code'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="w-full rounded-xl border border-navy-700 bg-navy-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none tracking-[0.3em] text-center"
                    placeholder="123456"
                  />
                </div>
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
                {message && <p className="text-sm text-emerald-400">{message}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          <div className="mt-5 flex items-center justify-between">
            {mode !== 'login' && (
              <button
                onClick={() => { setMode('login'); setError(''); setMessage(''); }}
                className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-gold-400 transition-colors"
              >
                <ArrowLeft size={15} /> Back to login
              </button>
            )}
            <Link to="/" className={`inline-flex items-center gap-2 text-sm text-slate-400 hover:text-gold-400 transition-colors ${mode === 'login' ? 'w-full justify-center' : 'ml-auto'}`}>
              Back to website <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
