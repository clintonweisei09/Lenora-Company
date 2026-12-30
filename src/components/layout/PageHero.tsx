import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { BackButton } from '@/components/ui/BackButton';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  bgImage: string;
  breadcrumb?: { label: string; to?: string }[];
  backTo?: string;
  children?: ReactNode;
}

export function PageHero({ title, subtitle, bgImage, breadcrumb, backTo, children }: PageHeroProps) {
  const fallbackBack =
    backTo ||
    (breadcrumb && breadcrumb.length >= 2 && breadcrumb[breadcrumb.length - 2].to
      ? breadcrumb[breadcrumb.length - 2].to
      : '/');

  return (
    <section className="relative flex min-h-[42svh] sm:min-h-[50vh] items-end overflow-hidden">
      <div className="absolute inset-0">
        <img src={bgImage} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-navy-950/45" />
      </div>
      <div className="container-px mx-auto max-w-7xl w-full relative z-10 pb-10 pt-24 sm:pb-14 sm:pt-32">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <BackButton variant="light" fallbackTo={fallbackBack} />
          {breadcrumb && (
            <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/65">
              {breadcrumb.map((crumb, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-gold-400 transition-colors">{crumb.label}</Link>
                  ) : (
                    <span className="text-white/95 line-clamp-1">{crumb.label}</span>
                  )}
                  {i < breadcrumb.length - 1 && <ChevronRight size={14} className="text-white/40 shrink-0" />}
                </span>
              ))}
            </nav>
          )}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-white text-balance leading-[1.12] animate-slide-up">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3.5 sm:mt-5 max-w-2xl text-base sm:text-lg text-white/80 leading-relaxed animate-slide-up animate-delay-100">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

