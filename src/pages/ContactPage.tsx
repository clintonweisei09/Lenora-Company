import { useState, useEffect } from 'react';
import {
  Phone, Mail, MapPin, Clock, Send, Loader2, CheckCircle2, MessageCircle,
  Linkedin, Twitter, Facebook, Instagram, ArrowRight,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { submitContactMessage, getFaqEntries } from '@/lib/data';
import { isValidEmail } from '@/lib/validation';
import { FAQ } from '@/components/sections/FAQ';
import type { FaqEntry } from '@/types';

export function ContactPage() {
  useSEO({
    title: 'Contact Us',
    description: 'Get in touch with Lenora. Find our office location, phone, email, business hours, and send us a message about your project.',
    path: '/contact',
  });
  const { settings } = useSiteSettings();

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [faqs, setFaqs] = useState<FaqEntry[]>([]);

  useEffect(() => {
    getFaqEntries().then(setFaqs).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!name || !email || !message) {
      setStatus('error');
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!isValidEmail(email)) {
      setStatus('error');
      setError('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setError('');
    try {
      await submitContactMessage({
        name,
        email,
        phone: phone || undefined,
        subject: subject || undefined,
        message,
      });
      setStatus('success');
      form.reset();
    } catch {
      setStatus('error');
      setError('Something went wrong. Please try again later.');
    }
  };

  const phoneRaw = settings.phone.replace(/[^\d+]/g, '');
  const contactCards = [
    settings.phone ? { icon: Phone, label: 'Phone', value: settings.phone, href: `tel:${phoneRaw}` } : null,
    settings.email ? { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` } : null,
    settings.address ? { icon: MapPin, label: 'Office', value: settings.address } : null,
    settings.hours ? { icon: Clock, label: 'Business Hours', value: settings.hours } : null,
  ].filter(Boolean) as Array<{ icon: typeof Phone; label: string; value: string; href?: string }>;

  const socials = [
    { Icon: Linkedin, href: settings.linkedin_url, label: 'LinkedIn' },
    { Icon: Twitter, href: settings.twitter_url, label: 'Twitter' },
    { Icon: Facebook, href: settings.facebook_url, label: 'Facebook' },
    { Icon: Instagram, href: settings.instagram_url, label: 'Instagram' },
  ].filter((s) => Boolean(s.href));

  const hasCoords = settings.office_lat != null && settings.office_lng != null;

  return (
    <>
      <PageHero
        title="Contact Us"
        subtitle="Ready to start your next project? Get in touch and our team will respond within 3–5 business days."
        bgImage="https://images.pexels.com/photos/2079296/pexels-photo-2079296.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      {/* Contact info cards (only rendered for fields configured in Admin Settings) */}
      {contactCards.length > 0 && (
        <section className="-mt-10 relative z-10">
          <div className="container-px mx-auto max-w-7xl">
            <div className={`grid gap-5 sm:grid-cols-2 ${contactCards.length >= 4 ? 'lg:grid-cols-4' : contactCards.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
              {contactCards.map((card, i) => (
                <Reveal key={card.label} delay={i * 80}>
                  <div className="h-full rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 shadow-lg">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                      <card.icon size={22} />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{card.label}</h3>
                    {card.href ? (
                      <a href={card.href} className="mt-1.5 block text-sm font-medium text-navy-950 dark:text-white hover:text-gold-500 transition-colors">{card.value}</a>
                    ) : (
                      <p className="mt-1.5 text-sm font-medium text-navy-950 dark:text-white">{card.value}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Form + map */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl grid gap-10 lg:grid-cols-2">
          {/* Form */}
          <Reveal>
            <SectionHeading eyebrow="Send a Message" title="Tell us about your project" />
            {status === 'success' ? (
              <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 p-10 text-center">
                <CheckCircle2 size={48} className="text-emerald-500" />
                <p className="font-display text-xl font-semibold text-emerald-700 dark:text-emerald-400">Message sent!</p>
                <p className="text-sm text-emerald-600 dark:text-emerald-400/80">Thank you for reaching out. We'll get back to you within 3–5 business days.</p>
                <button onClick={() => setStatus('idle')} className="mt-2 btn-outline text-sm">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full Name" name="name" required />
                  <Field label="Email" name="email" type="email" required />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Phone" name="phone" type="tel" />
                  <Field label="Subject" name="subject" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
                    Message<span className="text-gold-500"> *</span>
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    required
                    maxLength={5000}
                    placeholder="Describe your project, timeline, and any specific requirements..."
                    className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>
                {status === 'error' && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                <button type="submit" disabled={status === 'loading'} className="btn-primary disabled:opacity-60">
                  {status === 'loading' ? <Loader2 size={18} className="animate-spin" /> : <><Send size={16} /> Send Message</>}
                </button>
              </form>
            )}

            {/* WhatsApp + social */}
            {(settings.whatsapp || socials.length > 0) && (
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1da851] transition-colors"
                  >
                    <MessageCircle size={18} /> Chat on WhatsApp
                  </a>
                )}
                {socials.length > 0 && (
                  <div className="flex gap-2.5">
                    {socials.map(({ Icon, href, label }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-gold-400 hover:text-navy-950 transition-colors"
                      >
                        <Icon size={18} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Reveal>

          {/* Map */}
          <Reveal delay={150}>
            {hasCoords ? (
              <div className="h-full flex flex-col gap-3">
                <div className="flex-1 min-h-[400px] overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700/50 shadow-sm">
                  <iframe
                    title={`${settings.company_name || 'Lenora'} office location`}
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${settings.office_lng! - 0.015}%2C${settings.office_lat! - 0.01}%2C${settings.office_lng! + 0.015}%2C${settings.office_lat! + 0.01}&layer=mapnik&marker=${settings.office_lat}%2C${settings.office_lng}`}
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: '400px' }}
                    loading="lazy"
                  />
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${settings.office_lat}&mlon=${settings.office_lng}#map=15/${settings.office_lat}/${settings.office_lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-500 hover:text-gold-400 transition-colors"
                >
                  Open in OpenStreetMap <ArrowRight size={14} />
                </a>
              </div>
            ) : (
              <div className="h-full min-h-[360px] rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900/40 flex flex-col items-center justify-center p-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-400/10 text-gold-500">
                  <MapPin size={26} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-navy-950 dark:text-white">
                  {settings.address || 'Office Location'}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  {settings.address
                    ? 'Add exact office coordinates in Admin Settings to display an interactive map pin here.'
                    : 'Configure your office address and coordinates in Admin Settings to show them here.'}
                </p>
                {settings.address && (
                  <a
                    href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(settings.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 btn-outline text-sm"
                  >
                    Search on OpenStreetMap <ArrowRight size={15} />
                  </a>
                )}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && <FAQ entries={faqs} title="Contact & Service FAQ" />}
    </>
  );
}

function Field({ label, name, type = 'text', required }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
        {label}{required && <span className="text-gold-500"> *</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
      />
    </div>
  );
}
