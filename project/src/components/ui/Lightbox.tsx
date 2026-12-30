import { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LightboxProps {
  images: { url: string; caption?: string | null }[];
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
}

export function Lightbox({ images, index, onClose, onNavigate }: LightboxProps) {
  const next = useCallback(() => onNavigate((index + 1) % images.length), [index, images.length, onNavigate]);
  const prev = useCallback(() => onNavigate((index - 1 + images.length) % images.length), [index, images.length, onNavigate]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose, next, prev]);

  const current = images[index];
  if (!current) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/90 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
    >
      <button
        className="absolute top-5 right-5 rounded-full p-2.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        onClick={onClose}
        aria-label="Close"
      >
        <X size={24} />
      </button>

      {images.length > 1 && (
        <>
          <button
            className={cn(
              'absolute left-3 sm:left-6 rounded-full p-2.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors'
            )}
            onClick={(e) => { e.stopPropagation(); prev(); }}
            aria-label="Previous image"
          >
            <ChevronLeft size={28} />
          </button>
          <button
            className="absolute right-3 sm:right-6 rounded-full p-2.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            onClick={(e) => { e.stopPropagation(); next(); }}
            aria-label="Next image"
          >
            <ChevronRight size={28} />
          </button>
        </>
      )}

      <figure className="max-w-5xl max-h-[85vh] px-4" onClick={(e) => e.stopPropagation()}>
        <img
          src={current.url}
          alt={current.caption || ''}
          className="max-h-[78vh] w-auto rounded-lg object-contain shadow-2xl"
        />
        {current.caption && (
          <figcaption className="mt-3 text-center text-sm text-white/70">{current.caption}</figcaption>
        )}
        {images.length > 1 && (
          <p className="mt-2 text-center text-xs text-white/50">{index + 1} / {images.length}</p>
        )}
      </figure>
    </div>,
    document.body
  );
}
