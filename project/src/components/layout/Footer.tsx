import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Linkedin, Twitter, Facebook, Instagram, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { SITE, NAV_LINKS } from '@/lib/constants';
import { Logo } from './Logo';
import { subscribeNewsletter } from '@/lib/data';

const SERVICES_LINKS = [
  { label: 'Real Estate Development', slug: 'real-estate-development' },
  { label: 'Road Construction', slug: 'road-construction' },
  { label: 'Cabro Installation', slug: 'cabro-installation' },
  { label: 'Civil Engineering', slug: 'civil-engineering' },
  { label: 'Building Construction', slug: 'building-construction' },
  { label: 'Infrastructure Development', slug: 'infrastructure-development' },
];

export function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="container-px mx-auto max-w-7xl">
        <div className="py-14 lg:py-16 border-b border-navy-800">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Brand + contact */}
            <div className="lg:col-span-4">
              <Logo className="text-white" goldClassName="text-gold-400" />
              <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-sm">
                Experts in Real Estate, Road Construction, Cabro Installation, Civil Engineering, and Infrastructure Development across East Africa.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-gold-400" />
                  <span className="text-slate-400">{SITE.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={18} className="shrink-0 text-gold-400" />
                  <a href={`tel:${SITE.phoneRaw}`} className="text-slate-400 hover:text-gold-400 transition-colors">{SITE.phone}</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={18} className="shrink-0 text-gold-400" />
                  <a href={`mailto:${SITE.email}`} className="text-slate-400 hover:text-gold-400 transition-colors">{SITE.email}</a>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-gold-400" />
                  <span className="text-slate-400">{SITE.hours}</span>
                </li>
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

            {/* Services */}
            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SERVICES_LINKS.map((s) => (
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
              <div className="mt-5 flex gap-3">
                {[
                  { Icon: Linkedin, href: SITE.social.linkedin, label: 'LinkedIn' },
                  { Icon: Twitter, href: SITE.social.twitter, label: 'Twitter' },
                  { Icon: Facebook, href: SITE.social.facebook, label: 'Facebook' },
                  { Icon: Instagram, href: SITE.social.instagram, label: 'Instagram' },
                ].map(({ Icon, href, label }) => (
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
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Lenora. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/admin" className="hover:text-gold-400 transition-colors">Admin</Link>
            <span>Building Tomorrow's Infrastructure Today</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setStatus('error');
      return;
    }
    setStatus('loading');
    try {
      await subscribeNewsletter(email);
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('success');
      setEmail('');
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
        onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
        placeholder="your@email.com"
        aria-label="Email address"
        className="rounded-full border border-navy-700 bg-navy-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-gold-400 focus:outline-none"
      />
      <button type="submit" disabled={status === 'loading'} className="btn-primary w-full text-sm !py-2.5 disabled:opacity-60">
        Subscribe <ArrowRight size={16} />
      </button>
      {status === 'error' && <p className="text-xs text-red-400">Please enter a valid email.</p>}
    </form>
  );
}
