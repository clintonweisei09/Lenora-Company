import { cn } from '@/lib/utils';

type Variant = 'completed' | 'ongoing' | 'upcoming';

const STYLES: Record<Variant, string> = {
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  ongoing: 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
  upcoming: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
};

const LABELS: Record<Variant, string> = {
  completed: 'Completed',
  ongoing: 'Ongoing',
  upcoming: 'Upcoming',
};

export function StatusBadge({ status, className }: { status: Variant; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize',
        STYLES[status],
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {LABELS[status]}
    </span>
  );
}
