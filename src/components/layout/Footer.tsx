import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Linkedin, Twitter, Facebook, Instagram, ArrowRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from '@/lib/constants';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Logo } from './Logo';
import { subscribeNewsletter } from '@/lib/data';
import { isValidEmail } from '@/lib/validation';

const SERVICES_LINKS = [
  { label: 'Real Estate Development', slug: 'real-estate-development' },
  { label: 'Road Construction', slug: 'road-construction' },
  { label: 'Cabro Installation', slug: 'cabro-installation' },
  { label: 'Civil Engineering', slug: 'civil-engineering' },
  { label: 'Building Construction', slug: 'building-construction' },
  { label: 'Infrastructure Development', slug: 'infrastructure-development' },
];

export function Footer() {
  const { settings } = useSiteSettings();
  const phoneHref = settings.phone ? settings.phone.replace(/[^\d+]/g, '') : '';
  const socialLinks = [
    { Icon: Linkedin, href: settings.linkedin_url, label: 'LinkedIn' },
    { Icon: Twitter, href: settings.twitter_url, label: 'Twitter' },
    { Icon: Facebook, href: settings.facebook_url, label: 'Facebook' },
    { Icon: Instagram, href: settings.instagram_url, label: 'Instagram' },
  ].filter((s) => s.href && /^https?:\/\//i.test(s.href));

  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="container-px mx-auto max-w-7xl">
        <div className="py-14 lg:py-16 border-b border-navy-800">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Brand + contact */}
            <div className="lg:col-span-4">
              <Logo className="text-white" goldClassName="text-gold-400" taglineClassName="text-gold-300" />
              <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-sm">
                Experts in Real Estate, Road Construction, Cabro Installation, Civil Engineering, and Infrastructure Development across East Africa.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {settings.address && (
                  <li className="flex items-start gap-3">
                    <MapPin size={18} className="mt-0.5 shrink-0 text-gold-400" />
                    <span className="text-slate-400">{settings.address}</span>
                  </li>
                )}
                {settings.phone && (
                  <li className="flex items-center gap-3">
                    <Phone size={18} className="shrink-0 text-gold-400" />
                    <a href={`tel:${phoneHref}`} className="text-slate-400 hover:text-gold-400 transition-colors">
                      {settings.phone}
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li className="flex items-center gap-3">
                    <Mail size={18} className="shrink-0 text-gold-400" />
                    <a href={`mailto:${settings.email}`} className="text-slate-400 hover:text-gold-400 transition-colors">
                      {settings.email}
                    </a>
                  </li>
                )}
                {settings.hours && (
                  <li className="flex items-start gap-3">
                    <Clock size={18} className="mt-0.5 shrink-0 text-gold-400" />
                    <span className="text-slate-400">{settings.hours}</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Quick links */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Pages</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-slate-400 hover:text-gold-400 transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services & Real Estate */}
            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Real Estate</h3>
              <ul className="mt-4 space-y-2.5 text-sm mb-6">
                <li><Link to="/properties/buy" className="text-slate-400 hover:text-gold-400 transition-colors">Buy a Property</Link></li>
                <li><Link to="/properties/rent" className="text-slate-400 hover:text-gold-400 transition-colors">Homes for Rent</Link></li>
                <li><Link to="/properties/land" className="text-slate-400 hover:text-gold-400 transition-colors">Lands & Plots</Link></li>
              </ul>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {SERVICES_LINKS.slice(0, 4).map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className="text-slate-400 hover:text-gold-400 transition-colors">
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Stay Updated</h3>
              <p className="mt-4 text-sm text-slate-400">
                Project updates and industry insights, straight to your inbox.
              </p>
              <FooterNewsletter />
              {socialLinks.length > 0 && (
                <div className="mt-5 flex gap-3">
                  {socialLinks.map(({ Icon, href, label }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-800 text-slate-400 hover:bg-gold-400 hover:text-navy-950 transition-colors"
                    >
                      <Icon size={17} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-6 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <p>© {new Date().getFullYear()} {settings.company_name || 'Lenora Company'}. All rights reserved.</p>
            <span className="hidden sm:inline text-navy-700">|</span>
            <DeveloperCredit />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link to="/admin" className="hover:text-gold-400 transition-colors">Admin</Link>
            <span className="text-slate-300 font-medium">{settings.tagline || 'Building & Road Contractor'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function DeveloperCredit() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <span>
        Developed by{' '}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="font-semibold text-gold-400 hover:text-gold-300 underline decoration-gold-400/50 underline-offset-2 transition-colors cursor-pointer"
        >
          clinton weisei
        </button>
      </span>

      {open && (
        <div
          role="dialog"
          aria-label="Developer contact details"
          className="absolute bottom-full left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mb-3 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-navy-700 bg-navy-900 p-4 text-left shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div>
              <p className="text-sm font-semibold text-white">Clinton Weisei</p>
              <p className="text-[11px] text-slate-400">Website Developer</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close contact details"
              className="rounded-lg p-1 text-slate-400 hover:bg-navy-800 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-2 border-t border-navy-800 pt-2.5 text-xs">
            <a
              href="tel:+254792505624"
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-slate-200 hover:bg-navy-800 hover:text-gold-400 transition-colors"
            >
              <Phone size={14} className="shrink-0 text-gold-400" />
              <span>+254792505624</span>
            </a>
            <a
              href="mailto:clintonweisei03@gmail.com"
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-slate-200 hover:bg-navy-800 hover:text-gold-400 transition-colors break-all"
            >
              <Mail size={14} className="shrink-0 text-gold-400" />
              <span>clintonweisei03@gmail.com</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      await subscribeNewsletter(email);
      setStatus('success');
      setEmail('');
    } catch (err) {
      setStatus('error');
      if (err instanceof Error && err.message === 'DUPLICATE_OR_DENIED') {
        setErrorMsg('This email may already be subscribed. Please try another email if not.');
      } else {
        setErrorMsg('Could not subscribe right now. Please try again later.');
      }
    }
  };

  if (status === 'success') {
    return (
      <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
        You're subscribed! Thank you for joining.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
      <input
        type="email"
        value={email}
        onChange={(e) => { setEmail(e.target.value); setStatus('idle'); setErrorMsg(''); }}
        placeholder="your@email.com"
        aria-label="Email address"
        className="rounded-full border border-navy-700 bg-navy-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
      />
      <button type="submit" disabled={status === 'loading'} className="btn-primary w-full text-sm !py-2.5 disabled:opacity-60">
        {status === 'loading' ? 'Subscribing...' : <>Subscribe <ArrowRight size={16} /></>}
      </button>
      {status === 'error' && <p className="text-xs text-red-400">{errorMsg}</p>}
    </form>
  );
}
