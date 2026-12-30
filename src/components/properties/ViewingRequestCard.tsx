import { useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, Loader2, Send } from 'lucide-react';
import { submitQuoteRequest } from '@/lib/data';
import { isValidEmail } from '@/lib/validation';
import type { Property } from '@/types';

interface ViewingRequestCardProps {
  property: Property;
}

const TIME_SLOTS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Midday (12:00 PM – 2:30 PM)',
  'Afternoon (2:30 PM – 5:00 PM)',
];

const inputClass =
  'w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-3.5 py-2.5 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30 transition-colors';

export function ViewingRequestCard({ property }: ViewingRequestCardProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const todayIso = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !date) {
      setStatus('error');
      setError('Please enter your name, email, and preferred viewing date.');
      return;
    }
    if (!isValidEmail(email)) {
      setStatus('error');
      setError('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setError('');

    const details = [
      `Viewing Request for: ${property.title}`,
      property.location ? `Location: ${property.location}` : null,
      `Preferred Date: ${date}`,
      `Preferred Time: ${timeSlot}`,
      note.trim() ? `Notes: ${note.trim()}` : null,
    ].filter(Boolean).join('\n');

    try {
      await submitQuoteRequest({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        project_type: 'Property Purchase Inquiry',
        project_location: property.location || undefined,
        project_description: details,
        preferred_contact: phone.trim() ? 'phone' : 'email',
        timeline: `Viewing: ${date}`,
      });
      setStatus('success');
    } catch {
      setStatus('error');
      setError('Unable to submit your request right now. Please try again.');
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 shadow-sm">
      <div className="flex items-center gap-2.5 mb-1.5">
        <CalendarDays size={18} className="text-gold-500" />
        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Schedule a Viewing</h3>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
        Book a private in-person tour with our property team.
      </p>

      {status === 'success' ? (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-5 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-500" />
          <p className="mt-2 font-semibold text-emerald-700 dark:text-emerald-400 text-sm">Viewing requested!</p>
          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400/80">
            We will confirm your slot for {date} ({timeSlot}) shortly.
          </p>
          <button
            type="button"
            onClick={() => { setStatus('idle'); setNote(''); }}
            className="mt-4 text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline"
          >
            Request another time
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-800 dark:text-slate-200">
              Full Name <span className="text-gold-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-800 dark:text-slate-200">
              Email <span className="text-gold-500">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-800 dark:text-slate-200">
              Phone / WhatsApp
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+254 700 000 000"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-800 dark:text-slate-200">
              Preferred Date <span className="text-gold-500">*</span>
            </label>
            <input
              type="date"
              required
              min={todayIso}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-medium text-navy-800 dark:text-slate-200">
              <Clock size={12} className="text-slate-400" /> Preferred Time
            </label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className={inputClass}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-800 dark:text-slate-200">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any questions or access notes..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {status === 'error' && (
            <p className="rounded-lg bg-red-50 dark:bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full text-sm !py-2.5 disabled:opacity-60">
            {status === 'loading' ? (
              <><Loader2 size={15} className="animate-spin" /> Sending...</>
            ) : (
              <><Send size={15} /> Book Viewing</>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
