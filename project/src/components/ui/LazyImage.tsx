import { useState } from 'react';
import { cn } from '@/lib/utils';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

export function LazyImage({ src, alt, className, imgClassName, loading = 'lazy' }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn('overflow-hidden bg-slate-200 dark:bg-navy-800', className)}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        className={cn(
          'h-full w-full object-cover transition-all duration-700',
          loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-105 blur-sm',
          imgClassName
        )}
      />
    </div>
  );
}
