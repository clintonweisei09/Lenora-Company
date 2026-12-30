import { useEffect, useState, useRef, type RefObject } from 'react';

export function useReveal<T extends HTMLElement = HTMLDivElement>(
  options: { threshold?: number; rootMargin?: string; once?: boolean } = {}
): [RefObject<T | null>, boolean] {
  const { threshold = 0.01, rootMargin = '0px 0px -10px 0px', once = true } = options;
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Immediately show if IntersectionObserver is unavailable
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    // Immediately show if already overlapping or above the viewport (common on mobile)
    const rect = el.getBoundingClientRect();
    const viewH = window.innerHeight || document.documentElement.clientHeight || 800;
    if (rect.top < viewH * 1.05) {
      setVisible(true);
      if (once) return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < viewH) {
          setVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(el);

    // Safety fallback so very tall sections on small mobile screens never remain stuck hidden
    const fallbackTimer = window.setTimeout(() => setVisible(true), 1200);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [threshold, rootMargin, once]);

  return [ref, visible];
}
