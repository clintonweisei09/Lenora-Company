import { useEffect } from 'react';

interface SEOOptions {
  title?: string;
  description?: string;
  path?: string;
}

export function useSEO({ title, description, path }: SEOOptions) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Lenora` : 'Lenora | Building Tomorrow\'s Infrastructure Today';
    document.title = fullTitle;
    const defaultDesc = 'Experts in Real Estate, Road Construction, Cabro Installation, Civil Engineering, and Infrastructure Development.';
    const desc = description || defaultDesc;

    setMeta('description', desc);
    setMeta('og:title', fullTitle, true);
    setMeta('og:description', desc, true);
    if (path) setMeta('og:url', `https://lenora.co.ke${path}`, true);
  }, [title, description, path]);
}

function setMeta(name: string, content: string, property = false) {
  const attr = property ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}
