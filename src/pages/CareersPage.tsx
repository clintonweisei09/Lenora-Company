import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Clock, ArrowRight, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DynamicIcon } from '@/components/icons/DynamicIcon';
import { getCareers, submitJobApplication } from '@/lib/data';
import { isValidEmail, isSafeHttpUrl } from '@/lib/validation';
import type { Career } from '@/types';
import { cn } from '@/lib/utils';

export function CareersPage() {
  useSEO({ title: 'Careers', description: 'Join Lenora — view open positions in engineering, operations, and project management. Build your career with East Africa\'s trusted infrastructure company.', path: '/careers' });

  const [careers, setCareers] = useState<Career[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Career | null>(null);
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    getCareers().then((c) => { setCareers(c); setSelectedJob(c[0] || null); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const resumeUrl = String(data.get('resume_url') || '').trim();
    const coverLetter = String(data.get('cover_letter') || '').trim();

    if (!name || !email) {
      setFormStatus('error');
      setFormError('Please fill in your name and email.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormStatus('error');
      setFormError('Please enter a valid email address.');
      return;
    }
    if (resumeUrl && !isSafeHttpUrl(resumeUrl)) {
      setFormStatus('error');
      setFormError('Resume link must start with https:// or http://');
      return;
    }

    setFormStatus('loading');
    setFormError('');
    try {
      await submitJobApplication({
        career_id: selectedJob?.id,
        position: selectedJob?.position || 'General Application',
        name,
        email,
        phone: phone || undefined,
        resume_url: resumeUrl || undefined,
        cover_letter: coverLetter || undefined,
      });
      setFormStatus('success');
      form.reset();
    } catch {
      setFormStatus('error');
      setFormError('Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <PageHero
        title="Careers at Lenora"
        subtitle="Build your career with a team that's building tomorrow's infrastructure. We're always looking for talented engineers, managers, and craftspeople."
        bgImage="https://images.pexels.com/photos/8961126/pexels-photo-8961126.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Careers' }]}
      />

      {/* Why work with us */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              center
              eyebrow="Why Join Us"
              title="A workplace built on excellence and growth"
            />
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: 'Award', title: 'Career Growth', description: 'Structured career paths with mentorship from senior engineers and leaders.' },
              { icon: 'Users', title: 'Great Team', description: 'Work alongside 50+ professional engineers on projects that shape communities.' },
              { icon: 'Shield', title: 'Safety First', description: 'Zero-harm culture with world-class safety protocols on every site.' },
              { icon: 'Gauge', title: 'Meaningful Work', description: 'Build infrastructure that moves economies and improves lives.' },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 80}>
                <div className="h-full rounded-2xl border border-slate-200 dark:border-navy-700/50 p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                    <DynamicIcon name={item.icon} size={24} />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy-950 dark:text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Job listings + application form */}
      <section className="section-py bg-slate-50 dark:bg-navy-900/30">
        <div className="container-px mx-auto max-w-7xl grid gap-10 lg:grid-cols-12">
          {/* Listings */}
          <div className="lg:col-span-7">
            <Reveal>
              <SectionHeading eyebrow="Open Positions" title="Current job openings" />
            </Reveal>
            <div className="mt-8 space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-2xl bg-white dark:bg-navy-800 animate-pulse" />
                ))
              ) : careers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 p-10 text-center">
                  <p className="text-slate-500 dark:text-slate-400">No open positions at the moment. Send us a general application below.</p>
                </div>
              ) : (
                careers.map((job, i) => (
                  <Reveal key={job.id} delay={i * 60}>
                    <button
                      onClick={() => { setSelectedJob(job); setFormStatus('idle'); }}
                      className={cn(
                        'w-full text-left rounded-2xl border p-6 transition-all',
                        selectedJob?.id === job.id
                          ? 'border-gold-400 bg-white dark:bg-navy-800 shadow-md'
                          : 'border-slate-200 dark:border-navy-700/50 bg-white/50 dark:bg-navy-800/30 hover:border-gold-400/40'
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">{job.position}</h3>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                            {job.department && <span className="flex items-center gap-1.5"><Briefcase size={14} /> {job.department}</span>}
                            {job.location && <span className="flex items-center gap-1.5"><MapPin size={14} /> {job.location}</span>}
                            <span className="flex items-center gap-1.5"><Clock size={14} /> {job.type}</span>
                          </div>
                        </div>
                        <ArrowRight size={18} className="text-gold-500" />
                      </div>
                    </button>
                  </Reveal>
                ))
              )}
            </div>

            {/* Selected job details */}
            {selectedJob && (
              <Reveal>
                <div className="mt-6 rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-7">
                  <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white">{selectedJob.position}</h3>
                  {selectedJob.description && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedJob.description}</p>
                  )}
                  {selectedJob.requirements.length > 0 && (
                    <div className="mt-5">
                      <h4 className="text-sm font-semibold text-navy-950 dark:text-white mb-3">Requirements</h4>
                      <ul className="space-y-2">
                        {selectedJob.requirements.map((req) => (
                          <li key={req} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-gold-500" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    {selectedJob.experience && <span className="text-slate-500 dark:text-slate-400">Experience: <span className="font-medium text-navy-800 dark:text-slate-200">{selectedJob.experience}</span></span>}
                    {selectedJob.salary && <span className="text-slate-500 dark:text-slate-400">Salary: <span className="font-medium text-navy-800 dark:text-slate-200">{selectedJob.salary}</span></span>}
                  </div>
                </div>
              </Reveal>
            )}
          </div>

          {/* Application form */}
          <div className="lg:col-span-5">
            <Reveal delay={100}>
              <div className="sticky top-24 rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-7 shadow-sm">
                <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white">
                  Apply{selectedJob ? ` for ${selectedJob.position}` : ''}
                </h3>

                {formStatus === 'success' ? (
                  <div className="mt-6 flex flex-col items-center gap-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-8 text-center">
                    <CheckCircle2 size={40} className="text-emerald-500" />
                    <p className="font-medium text-emerald-700 dark:text-emerald-400">Application submitted!</p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400/80">We'll review your application and get back to you soon.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <Field label="Full Name" name="name" required />
                    <Field label="Email" name="email" type="email" required />
                    <Field label="Phone" name="phone" type="tel" />
                    <Field label="Resume / CV Link (optional)" name="resume_url" type="url" placeholder="https://drive.google.com/..." />
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Cover Letter</label>
                      <textarea
                        name="cover_letter"
                        rows={4}
                        placeholder="Tell us why you're a great fit..."
                        className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                      />
                    </div>
                    {formStatus === 'error' && <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>}
                    <button type="submit" disabled={formStatus === 'loading'} className="btn-primary w-full disabled:opacity-60">
                      {formStatus === 'loading' ? <Loader2 size={18} className="animate-spin" /> : <><Send size={16} /> Submit Application</>}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

function Field({ label, name, type = 'text', required, placeholder }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
        {label}{required && <span className="text-gold-500"> *</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
      />
    </div>
  );
}

