import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Moon, Sun, Search, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NAV_LINKS, SITE } from '@/lib/constants';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const isHome = location.pathname === '/';
  const onDarkSurface = isHome && !scrolled;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/projects?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-white/90 dark:bg-navy-950/90 backdrop-blur-lg border-b border-slate-200/60 dark:border-navy-800/60 shadow-sm'
            : 'bg-transparent'
        )}
      >
        <nav className="container-px mx-auto max-w-7xl flex h-18 items-center justify-between gap-4 py-3.5">
          <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="Lenora home">
            <Logo
              className={cn(onDarkSurface && !scrolled ? 'text-white' : 'text-navy-950 dark:text-white')}
              goldClassName="text-gold-400"
            />
          </Link>

          {/* Desktop nav */}
          <ul className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.to;
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={cn(
                      'relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors',
                      onDarkSurface
                        ? 'text-white/85 hover:text-white'
                        : 'text-navy-800 dark:text-slate-200 hover:text-gold-500',
                      active && (onDarkSurface ? 'text-white' : 'text-gold-500')
                    )}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-3.5 right-3.5 -bottom-0.5 h-0.5 rounded-full bg-gold-400"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen((s) => !s)}
              className={cn(
                'rounded-full p-2.5 transition-colors',
                onDarkSurface ? 'text-white/85 hover:bg-white/10' : 'text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800'
              )}
              aria-label="Search projects"
            >
              <Search size={19} />
            </button>
            <button
              onClick={toggleTheme}
              className={cn(
                'rounded-full p-2.5 transition-colors',
                onDarkSurface ? 'text-white/85 hover:bg-white/10' : 'text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800'
              )}
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link
              to="/quote"
              className="hidden sm:inline-flex btn-primary !px-5 !py-2.5 text-sm"
            >
              Request a Quote
            </Link>
            <button
              onClick={() => setMobileOpen(true)}
              className={cn(
                'lg:hidden rounded-full p-2.5 transition-colors',
                onDarkSurface ? 'text-white hover:bg-white/10' : 'text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800'
              )}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>

        {/* Search dropdown */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-slate-200/60 dark:border-navy-800/60 bg-white dark:bg-navy-950"
            >
              <form onSubmit={handleSearch} className="container-px mx-auto max-w-7xl py-4">
                <div className="relative">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    autoFocus
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search projects by name, location, or type..."
                    className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 pl-12 pr-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] lg:hidden"
          >
            <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white dark:bg-navy-950 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-navy-800">
                <Logo className="text-navy-950 dark:text-white" goldClassName="text-gold-400" />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-2 text-navy-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
                  aria-label="Close menu"
                >
                  <X size={22} />
                </button>
              </div>
              <ul className="flex-1 overflow-y-auto p-4 space-y-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors',
                        location.pathname === link.to
                          ? 'bg-gold-400/10 text-gold-600 dark:text-gold-400'
                          : 'text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800'
                      )}
                    >
                      {link.label}
                      <ArrowRight size={16} className="opacity-40" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="p-5 border-t border-slate-200 dark:border-navy-800">
                <Link to="/quote" className="btn-primary w-full">Request a Quote</Link>
                <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">{SITE.phone}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
