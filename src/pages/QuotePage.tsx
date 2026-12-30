import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Send, Loader2, CheckCircle2, MapPin, Phone, Mail, MessageCircle,
  ArrowRight, Building2, User, DollarSign, Calendar, FileText, Eye,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { submitQuoteRequest } from '@/lib/data';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { isValidEmail } from '@/lib/validation';
import { cn } from '@/lib/utils';

const PROJECT_TYPES = [
  'Road Construction',
  'Building Construction',
  'Cabro Paving',
  'Real Estate Development',
  'Infrastructure (Water/Sewer)',
  'Bridge Construction',
  'Drainage Works',
  'Site Grading & Earthworks',
  'Property Purchase Inquiry',
  'Other',
];

const BUDGET_RANGES = [
  'Under KSh 1M',
  'KSh 1M – 5M',
  'KSh 5M – 20M',
  'KSh 20M – 100M',
  'KSh 100M+',
  'To be discussed',
];

const TIMELINES = [
  'Immediate (within 1 month)',
  'Short-term (1–3 months)',
  'Medium-term (3–6 months)',
  'Long-term (6+ months)',
  'Planning phase',
];

export function QuotePage() {
  useSEO({
    title: 'Request a Quote',
    description: 'Get a personalized quote for your construction, infrastructure, or real estate project. Tell us about your project and we\'ll respond within 3–5 business days.',
    path: '/quote',
  });

  const { settings } = useSiteSettings();
  const [searchParams] = useSearchParams();
  const paramType = searchParams.get('type') || '';
  const paramSubject = searchParams.get('subject') || '';
  const paramLocation = searchParams.get('location') || '';

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    project_type: paramType,
    budget_range: '',
    project_location: paramLocation,
    project_description: paramSubject ? `Inquiry regarding: ${paramSubject}\n\n` : '',
    preferred_contact: 'email' as 'email' | 'phone' | 'whatsapp',
    timeline: '',
  });

  useEffect(() => {
    if (!paramType && !paramSubject && !paramLocation) return;
    setForm((prev) => ({
      ...prev,
      project_type: prev.project_type || paramType,
      project_location: prev.project_location || paramLocation,
      project_description: prev.project_description || (paramSubject ? `Inquiry regarding: ${paramSubject}\n\n` : ''),
    }));
  }, [paramType, paramSubject, paramLocation]);

  const projectTypeOptions = useMemo(() => {
    if (form.project_type && !PROJECT_TYPES.includes(form.project_type)) {
      return [form.project_type, ...PROJECT_TYPES];
    }
    return PROJECT_TYPES;
  }, [form.project_type]);

  const update = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.project_type || !form.project_description.trim()) {
      setStatus('error');
      setError('Please fill in your name, email, project type, and project description.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setStatus('error');
      setError('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setError('');
    try {
      await submitQuoteRequest({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        company: form.company || undefined,
        project_type: form.project_type,
        budget_range: form.budget_range || undefined,
        project_location: form.project_location || undefined,
        project_description: form.project_description,
        preferred_contact: form.preferred_contact,
        timeline: form.timeline || undefined,
      });
      setStatus('success');
    } catch {
      setStatus('error');
      setError('Something went wrong. Please try again or call us directly.');
    }
  };

  const phoneRaw = settings.phone.replace(/[^\d+]/g, '');
  const contactItems = [
    settings.phone ? { icon: Phone, label: 'Call Us', value: settings.phone, href: `tel:${phoneRaw}` } : null,
    settings.email ? { icon: Mail, label: 'Email Us', value: settings.email, href: `mailto:${settings.email}` } : null,
    settings.whatsapp ? { icon: MessageCircle, label: 'WhatsApp', value: `+${settings.whatsapp}`, href: `https://wa.me/${settings.whatsapp}` } : null,
  ].filter(Boolean) as Array<{ icon: typeof Phone; label: string; value: string; href: string }>;

  const hasCoords = settings.office_lat != null && settings.office_lng != null;

  return (
    <>
      <PageHero
        title="Request a Quote"
        subtitle="Tell us about your project and get a detailed, no-obligation quote within 3–5 business days. Whether it's construction, infrastructure, or real estate — we're ready to deliver."
        bgImage="https://images.pexels.com/photos/2309171/pexels-photo-2309171.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Request a Quote' }]}
      />

      {/* Quick contact strip (only shows methods configured in Admin Settings) */}
      {contactItems.length > 0 && (
        <section className="-mt-10 relative z-10">
          <div className="container-px mx-auto max-w-7xl">
            <div className={`grid gap-4 ${contactItems.length === 3 ? 'sm:grid-cols-3' : contactItems.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-1 max-w-md mx-auto'}`}>
              {contactItems.map((item, i) => (
                <Reveal key={item.label} delay={i * 80}>
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="flex items-center gap-4 rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-5 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500 shrink-0">
                      <item.icon size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.label}</p>
                      <p className="mt-0.5 text-sm font-medium text-navy-950 dark:text-white">{item.value}</p>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Form + Preview */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl grid gap-10 lg:grid-cols-2">
          {/* Form */}
          <Reveal>
            <SectionHeading eyebrow="Project Details" title="Tell us about your project" />
            {status === 'success' ? (
              <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 p-10 text-center">
                <CheckCircle2 size={48} className="text-emerald-500" />
                <p className="font-display text-xl font-semibold text-emerald-700 dark:text-emerald-400">Quote request sent!</p>
                <p className="text-sm text-emerald-600 dark:text-emerald-400/80">
                  Thank you, {form.name.split(' ')[0]}. We've received your request and will respond within 3–5 business days.
                </p>
                <div className="mt-4 flex flex-col sm:flex-row gap-3">
                  <button onClick={() => { setStatus('idle'); setForm({ name: '', email: '', phone: '', company: '', project_type: '', budget_range: '', project_location: '', project_description: '', preferred_contact: 'email', timeline: '' }); }} className="btn-outline text-sm">
                    Submit another request
                  </button>
                  <Link to="/" className="btn-primary text-sm">Back to Home</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Full Name" icon={User} required>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => update('name', e.target.value)}
                      required
                      placeholder="John Doe"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Email" icon={Mail} required>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      required
                      placeholder="john@example.com"
                      className={inputClass}
                    />
                  </FormField>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Phone" icon={Phone}>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="+254 700 000 000"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Company" icon={Building2}>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => update('company', e.target.value)}
                      placeholder="Your company (optional)"
                      className={inputClass}
                    />
                  </FormField>
                </div>

                <FormField label="Project Type" icon={FileText} required>
                  <select
                    value={form.project_type}
                    onChange={(e) => update('project_type', e.target.value)}
                    required
                    className={inputClass}
                  >
                    <option value="">Select a project type</option>
                    {projectTypeOptions.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </FormField>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Budget Range" icon={DollarSign}>
                    <select
                      value={form.budget_range}
                      onChange={(e) => update('budget_range', e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select budget range</option>
                      {BUDGET_RANGES.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="Timeline" icon={Calendar}>
                    <select
                      value={form.timeline}
                      onChange={(e) => update('timeline', e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select timeline</option>
                      {TIMELINES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </FormField>
                </div>

                <FormField label="Project Location" icon={MapPin}>
                  <input
                    type="text"
                    value={form.project_location}
                    onChange={(e) => update('project_location', e.target.value)}
                    placeholder="e.g. Westlands, Nairobi"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Project Description" icon={FileText} required>
                  <textarea
                    value={form.project_description}
                    onChange={(e) => update('project_description', e.target.value)}
                    rows={5}
                    required
                    placeholder="Describe your project in detail — scope, requirements, specifications, any particular challenges..."
                    className={cn(inputClass, 'resize-y')}
                  />
                </FormField>

                <FormField label="Preferred Contact Method">
                  <div className="grid grid-cols-3 gap-2">
                    {(['email', 'phone', 'whatsapp'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => update('preferred_contact', method)}
                        className={cn(
                          'rounded-xl border px-4 py-2.5 text-sm font-medium capitalize transition-all',
                          form.preferred_contact === method
                            ? 'border-gold-400 bg-gold-400/10 text-gold-600 dark:text-gold-400'
                            : 'border-slate-300 dark:border-navy-700 text-slate-600 dark:text-slate-400 hover:border-gold-300'
                        )}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </FormField>

                {status === 'error' && (
                  <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-4 py-3">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}

                <button type="submit" disabled={status === 'loading'} className="btn-primary w-full disabled:opacity-60">
                  {status === 'loading' ? (
                    <><Loader2 size={18} className="animate-spin" /> Submitting...</>
                  ) : (
                    <><Send size={18} /> Submit Quote Request</>
                  )}
                </button>
              </form>
            )}
          </Reveal>

          {/* Live Preview + Map */}
          <Reveal delay={150}>
            <div className="sticky top-24 space-y-6">
              {/* Live Preview Card */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Eye size={18} className="text-gold-500" />
                  <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Live Preview</h3>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-navy-700/50 bg-white dark:bg-navy-800 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-br from-navy-900 to-navy-950 p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">Quote Request Summary</p>
                    <h4 className="mt-2 font-display text-xl font-semibold text-white">
                      {form.name || 'Your Name'}
                    </h4>
                    <p className="text-sm text-white/70">{form.email || 'your.email@example.com'}</p>
                  </div>
                  <div className="p-6 space-y-4">
                    <PreviewRow label="Project Type" value={form.project_type} />
                    <PreviewRow label="Budget" value={form.budget_range} />
                    <PreviewRow label="Timeline" value={form.timeline} />
                    <PreviewRow label="Location" value={form.project_location} />
                    <PreviewRow label="Company" value={form.company} />
                    <PreviewRow label="Contact Via" value={form.preferred_contact ? form.preferred_contact.charAt(0).toUpperCase() + form.preferred_contact.slice(1) : ''} />
                    {form.project_description && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Description</p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-6">
                          {form.project_description}
                        </p>
                      </div>
                    )}
                    {form.phone && (
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-navy-700/50">
                        <Phone size={14} className="text-gold-500" />
                        <span className="text-sm text-slate-600 dark:text-slate-400">{form.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-400 text-center">
                  This is how your request will appear to our team.
                </p>
              </div>

              {/* Live Map (shown only when real office coordinates are configured) */}
              {hasCoords ? (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin size={18} className="text-gold-500" />
                    <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Our Location</h3>
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700/50 shadow-sm">
                    <iframe
                      title={`${settings.company_name || 'Lenora'} office location`}
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${settings.office_lng! - 0.015}%2C${settings.office_lat! - 0.01}%2C${settings.office_lng! + 0.015}%2C${settings.office_lat! + 0.01}&layer=mapnik&marker=${settings.office_lat}%2C${settings.office_lng}`}
                      width="100%"
                      height="280"
                      style={{ border: 0 }}
                      loading="lazy"
                    />
                  </div>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${settings.office_lat}&mlon=${settings.office_lng}#map=15/${settings.office_lat}/${settings.office_lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold-500 hover:text-gold-400 transition-colors"
                  >
                    Open in OpenStreetMap <ArrowRight size={14} />
                  </a>
                </div>
              ) : settings.address ? (
                <div className="rounded-2xl border border-slate-200 dark:border-navy-700/50 bg-slate-50 dark:bg-navy-900/40 p-5 flex items-center gap-3">
                  <MapPin size={20} className="text-gold-500 shrink-0" />
                  <p className="text-sm text-navy-950 dark:text-white">{settings.address}</p>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why choose us strip */}
      <section className="bg-slate-50 dark:bg-navy-900/30 section-py">
        <div className="container-px mx-auto max-w-7xl text-center">
          <Reveal>
            <SectionHeading
              eyebrow="Why Request a Quote from Lenora?"
              title="Trusted by clients across Kenya"
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                { title: 'Fast Response', desc: 'We respond to all quote requests within 3–5 business days with a detailed proposal.' },
                { title: 'No Obligation', desc: 'Our quotes are free and carry no obligation. You decide when you are ready to proceed.' },
                { title: 'Expert Team', desc: 'Our engineers and project managers bring 10+ years of experience to every estimate.' },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 80}>
                  <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-7 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-400/10 text-gold-500">
                      <CheckCircle2 size={26} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-navy-950 dark:text-white">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

const inputClass = 'w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30 transition-colors';

function FormField({
  label,
  icon: Icon,
  required,
  children,
}: {
  label: string;
  icon?: typeof User;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-navy-800 dark:text-slate-200">
        {Icon && <Icon size={14} className="text-slate-400" />}
        {label}{required && <span className="text-gold-500"> *</span>}
      </label>
      {children}
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 shrink-0">{label}</span>
      <span className="text-sm font-medium text-navy-950 dark:text-white text-right">{value}</span>
    </div>
  );
}
