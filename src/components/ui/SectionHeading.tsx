import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = false,
  light = false,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn(center && 'text-center mx-auto max-w-2xl', className)}>
      {eyebrow && (
        <span
          className={cn(
            'inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] mb-4',
            light ? 'text-gold-300' : 'text-gold-500'
          )}
        >
          <span className="h-px w-8 bg-gold-400" />
          {eyebrow}
        </span>
      )}
      <h2
        className={cn(
          'font-display font-semibold text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-balance',
          light ? 'text-white' : 'text-navy-950 dark:text-white'
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-5 text-base sm:text-lg leading-relaxed',
            light ? 'text-slate-200/80' : 'text-slate-600 dark:text-slate-300'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
