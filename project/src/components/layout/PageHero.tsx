import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  bgImage: string;
  breadcrumb?: { label: string; to?: string }[];
  children?: ReactNode;
}

export function PageHero({ title, subtitle, bgImage, breadcrumb, children }: PageHeroProps) {
  return (
    <section className="relative flex min-h-[52vh] items-end overflow-hidden">
      <div className="absolute inset-0">
        <img src={bgImage} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-navy-950/40" />
      </div>
      <div className="container-px mx-auto max-w-7xl relative z-10 pb-14 pt-32">
        {breadcrumb && (
          <nav className="mb-5 flex items-center gap-1.5 text-sm text-white/60">
            {breadcrumb.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-gold-400 transition-colors">{crumb.label}</Link>
                ) : (
                  <span className="text-white/90">{crumb.label}</span>
                )}
                {i < breadcrumb.length - 1 && <ChevronRight size={14} className="text-white/40" />}
              </span>
            ))}
          </nav>
        )}
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white text-balance leading-[1.1] animate-slide-up">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-2xl text-lg text-white/75 leading-relaxed animate-slide-up animate-delay-100">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
