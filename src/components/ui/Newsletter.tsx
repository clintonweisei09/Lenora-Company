import { useState } from 'react';
import { Mail, CheckCircle2, Loader2 } from 'lucide-react';
import { subscribeNewsletter } from '@/lib/data';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setStatus('error');
      setError('Please enter a valid email address.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      await subscribeNewsletter(email);
      setStatus('success');
      setEmail('');
    } catch (err: unknown) {
      setStatus('error');
      if (err instanceof Error && err.message === 'DUPLICATE_OR_DENIED') {
        setError('This email may already be subscribed.');
      } else {
        setError('Something went wrong. Please try again later.');
      }
    }
  };

  return (
    <div className="glass-card p-8 lg:p-10">
      <div className="flex flex-col lg:flex-row items-start gap-6">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-500">
          <Mail size={26} />
        </div>
        <div className="flex-1">
          <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white">
            Subscribe to our newsletter
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Get project updates, engineering insights, and company news delivered to your inbox.
          </p>

          {status === 'success' ? (
            <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={20} />
              <span className="text-sm font-medium">You're subscribed. Thank you for joining!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
                placeholder="your@email.com"
                aria-label="Email address"
                className="flex-1 rounded-full border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-5 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
              />
              <button type="submit" disabled={status === 'loading'} className="btn-primary disabled:opacity-60">
                {status === 'loading' ? <Loader2 size={18} className="animate-spin" /> : 'Subscribe'}
              </button>
            </form>
          )}
          {status === 'error' && <p className="mt-2.5 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
