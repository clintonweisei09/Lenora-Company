import { useEffect } from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export function OrganizationJsonLd() {
  const { settings } = useSiteSettings();

  useEffect(() => {
    const scriptId = 'lenora-org-jsonld';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const sameAs = [
      settings.linkedin_url,
      settings.twitter_url,
      settings.facebook_url,
      settings.instagram_url,
    ].filter(Boolean);

    const payload: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'GeneralContractor',
      name: settings.company_name || 'Lenora Company',
      description: settings.tagline || 'Building & Road Contractor',
      url: origin || undefined,
      telephone: settings.phone || undefined,
      email: settings.email || undefined,
      address: settings.address
        ? {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressCountry: 'KE',
          }
        : undefined,
      geo:
        settings.office_lat != null && settings.office_lng != null
          ? {
              '@type': 'GeoCoordinates',
              latitude: settings.office_lat,
              longitude: settings.office_lng,
            }
          : undefined,
      sameAs: sameAs.length > 0 ? sameAs : undefined,
    };

    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = scriptId;
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(payload);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [settings]);

  return null;
}
