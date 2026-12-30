import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gold-400 text-navy-950 shadow-lg shadow-gold-500/30 transition-all duration-300 hover:bg-gold-500 hover:-translate-y-1',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-4'
      )}
      aria-label="Back to top"
    >
      <ArrowUp size={20} />
    </button>
  );
}
