import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

export function LazyImage({ src, alt, className, imgClassName, loading = 'lazy' }: LazyImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    // Mobile browsers may finish cached images synchronously before onLoad attaches
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div className={cn('overflow-hidden bg-slate-200 dark:bg-navy-800', className)}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          'h-full w-full object-cover transition-all duration-500',
          loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-[1.03]',
          imgClassName
        )}
      />
    </div>
  );
}
