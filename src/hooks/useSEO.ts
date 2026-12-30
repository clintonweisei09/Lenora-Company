import { useEffect } from 'react';

interface SEOOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>> | null;
}

const DEFAULT_TITLE = 'Lenora Company | Building & Road Contractor';
const DEFAULT_DESC = 'Lenora Company — Building & Road Contractor delivering houses, roads, cabro paving, civil engineering, and real estate built to lasting standards.';

export function useSEO({ title, description, path, image, ogType = 'website', jsonLd }: SEOOptions) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title
      ? (title.includes('Lenora Company') ? title : `${title} | Lenora Company`)
      : DEFAULT_TITLE;
    document.title = fullTitle;

    const desc = (description || DEFAULT_DESC).slice(0, 300);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pathname = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = origin ? `${origin}${pathname.startsWith('/') ? pathname : `/${pathname}`}` : '';

    setMeta('description', desc);
    setMeta('og:site_name', 'Lenora Company', true);
    setMeta('og:type', ogType, true);
    setMeta('og:title', fullTitle, true);
    setMeta('og:description', desc, true);
    if (canonicalUrl) {
      setMeta('og:url', canonicalUrl, true);
      setCanonical(canonicalUrl);
    }

    setMeta('twitter:card', image ? 'summary_large_image' : 'summary');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', desc);

    if (image) {
      setMeta('og:image', image, true);
      setMeta('twitter:image', image);
    }
  }, [title, description, path, image, ogType]);

  useEffect(() => {
    const scriptId = 'lenora-page-jsonld';
    const existing = document.getElementById(scriptId);

    if (!jsonLdString) {
      if (existing) existing.remove();
      return;
    }

    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = scriptId;
      document.head.appendChild(script);
    }
    script.textContent = jsonLdString;

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [jsonLdString]);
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

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}
