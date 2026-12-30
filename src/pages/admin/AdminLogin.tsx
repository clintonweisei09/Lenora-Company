import { useState } from 'react';
import { ShieldAlert, LogOut, Loader2, ShieldCheck, RefreshCw, MailCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Logo } from '@/components/layout/Logo';

export function AdminLogin() {
  const {
    user,
    role,
    emailVerified,
    resolvedEmail,
    loading,
    error,
    signInWithGoogle,
    switchAccount,
    refreshAuth,
    resendVerification,
    signOut,
  } = useAuth();
  const [verificationSent, setVerificationSent] = useState(false);

  const signedInUnauthorized = Boolean(user && !role && !loading);
  const displayEmail = resolvedEmail || user?.email || 'unknown account';

  const handleResend = async () => {
    await resendVerification();
    setVerificationSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-15" />
      <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-gold-400/10 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700/60 p-8 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-6 font-display text-2xl font-semibold text-navy-950 dark:text-white">
            Admin Portal
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign in with your authorized Google account to manage Lenora.
          </p>
        </div>

        {signedInUnauthorized ? (
          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-5 text-center">
              <ShieldAlert size={36} className="mx-auto text-amber-500" />
              <h2 className="mt-3 font-display text-lg font-semibold text-amber-800 dark:text-amber-300">
                {emailVerified ? 'Access Not Authorized' : 'Email Verification Required'}
              </h2>
              {emailVerified ? (
                <p className="mt-1.5 text-sm text-amber-700 dark:text-amber-200/80">
                  Signed in as <span className="font-semibold break-all">{displayEmail}</span>, which does not currently have an active staff role. Ask an administrator to add your email in Staff &amp; Roles.
                </p>
              ) : (
                <p className="mt-1.5 text-sm text-amber-700 dark:text-amber-200/80">
                  Signed in as <span className="font-semibold break-all">{displayEmail}</span>, but Google/Firebase has not marked this email as verified yet. Verify your email, then click <strong>Refresh Status</strong>.
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 p-3 text-xs text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            {verificationSent && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-3 text-xs text-emerald-700 dark:text-emerald-300 text-center">
                Verification email sent. Check your inbox, confirm it, then click Refresh Status.
              </div>
            )}

            {!emailVerified && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleResend}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-gold-400 px-3 py-2.5 text-xs font-semibold text-navy-950 hover:bg-gold-300 transition-colors"
                >
                  <MailCheck size={14} /> Send Verification
                </button>
                <button
                  type="button"
                  onClick={refreshAuth}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-navy-700 px-3 py-2.5 text-xs font-semibold text-navy-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors"
                >
                  <RefreshCw size={14} /> Refresh Status
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={switchAccount}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-navy-950 dark:bg-gold-400 px-4 py-3 text-sm font-semibold text-white dark:text-navy-950 hover:opacity-95 transition-opacity"
            >
              <RefreshCw size={16} /> Switch Google Account
            </button>
            <button
              type="button"
              onClick={signOut}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-navy-700 px-4 py-2.5 text-xs font-semibold text-navy-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 p-3.5 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 rounded-xl bg-navy-950 dark:bg-gold-400 px-5 py-3.5 text-sm font-semibold text-white dark:text-navy-950 hover:opacity-95 transition-opacity disabled:opacity-60"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Checking credentials...</>
              ) : (
                <>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 pt-2 text-xs text-slate-400">
              <ShieldCheck size={14} className="text-gold-500" />
              Protected by verified Google Sign-In &amp; role-based access
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-slate-100 dark:border-navy-800 pt-5 text-center">
          <Link to="/" className="text-xs font-medium text-slate-500 hover:text-gold-500 transition-colors">
            ← Back to Lenora website
          </Link>
        </div>
      </div>
    </div>
  );
}
