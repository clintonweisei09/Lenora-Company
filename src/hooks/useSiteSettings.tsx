import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DEFAULT_SITE_SETTINGS } from '@/lib/defaultContent';
import type { SiteSettings } from '@/types';

interface SiteSettingsContextValue {
  settings: SiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'site_settings', 'main'));
      if (snap.exists()) {
        const data = snap.data() as Partial<SiteSettings>;
        const normalizedName =
          !data.company_name || data.company_name === 'Lenora'
            ? DEFAULT_SITE_SETTINGS.company_name
            : data.company_name;
        const normalizedTagline =
          !data.tagline ||
          data.tagline === "Building Tomorrow's Infrastructure Today" ||
          data.tagline === 'Building and Road Contractor'
            ? DEFAULT_SITE_SETTINGS.tagline
            : data.tagline;
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data,
          company_name: normalizedName,
          tagline: normalizedTagline,
          stats: Array.isArray(data.stats) && data.stats.length > 0 ? data.stats : DEFAULT_SITE_SETTINGS.stats,
          about_paragraphs: Array.isArray(data.about_paragraphs) && data.about_paragraphs.length > 0 ? data.about_paragraphs : DEFAULT_SITE_SETTINGS.about_paragraphs,
          services_process: Array.isArray(data.services_process) && data.services_process.length > 0 ? data.services_process : DEFAULT_SITE_SETTINGS.services_process,
        });
      }
    } catch {
      // Keep default site settings gracefully if doc does not exist yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
