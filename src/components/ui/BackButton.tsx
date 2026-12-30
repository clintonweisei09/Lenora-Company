import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BackButtonProps {
  /** Fallback route if the user landed directly on this page with no in-app history */
  fallbackTo?: string;
  label?: string;
  variant?: 'default' | 'light' | 'ghost';
  className?: string;
}

export function BackButton({
  fallbackTo = '/',
  label = 'Back',
  variant = 'default',
  className,
}: BackButtonProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = () => {
    // React Router sets location.key === 'default' on the initial entry after a hard load/direct link
    if (location.key && location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-2 rounded-full text-sm font-medium transition-all cursor-pointer active:scale-95',
        variant === 'light' &&
          'border border-white/25 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 backdrop-blur-sm',
        variant === 'default' &&
          'border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-3.5 py-1.5 text-navy-900 dark:text-slate-100 hover:border-gold-400 hover:text-gold-600 dark:hover:text-gold-400 shadow-sm',
        variant === 'ghost' &&
          'px-2 py-1.5 text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800',
        className
      )}
    >
      <ArrowLeft size={16} className="shrink-0" />
      <span>{label}</span>
    </button>
  );
}
