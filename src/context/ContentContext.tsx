import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createDefaultContent, SiteContent } from '../data/defaultContent';
import bundledContent from '../../data/content.json';

export const LOCAL_CONTENT_FALLBACK_KEY = 'halmaek_local_content_v1';

interface ContentContextValue {
  content: SiteContent;
  loading: boolean;
  serverReachable: boolean;
  setContent: React.Dispatch<React.SetStateAction<SiteContent>>;
  refreshContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

function mergeWithDefaults(partial: Partial<SiteContent> | null | undefined): SiteContent {
  const defaults = createDefaultContent();
  if (!partial || typeof partial !== 'object') return defaults;
  const clean = { ...partial } as Partial<SiteContent> & { _sync?: unknown };
  delete clean._sync;
  return {
    ...defaults,
    ...clean,
    media: { ...defaults.media, ...(clean.media || {}) },
    mediaAlts: { ...defaults.mediaAlts, ...(clean.mediaAlts || {}) },
    i18n: {
      VN: { ...defaults.i18n.VN, ...(clean.i18n?.VN || {}) },
      EN: { ...defaults.i18n.EN, ...(clean.i18n?.EN || {}) },
      CN: { ...defaults.i18n.CN, ...(clean.i18n?.CN || {}) },
    },
    menuConfig: {
      ...defaults.menuConfig,
      ...(clean.menuConfig || {}),
    },
    settings: {
      ...defaults.settings,
      ...(clean.settings || {}),
      seo: {
        VN: { ...defaults.settings.seo.VN, ...(clean.settings?.seo?.VN || {}) },
        EN: { ...defaults.settings.seo.EN, ...(clean.settings?.seo?.EN || {}) },
        CN: { ...defaults.settings.seo.CN, ...(clean.settings?.seo?.CN || {}) },
      },
    },
    meta: {
      ...defaults.meta,
      ...(clean.meta || {}),
    },
  };
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(() => {
    try {
      const localRaw = localStorage.getItem(LOCAL_CONTENT_FALLBACK_KEY);
      if (localRaw) {
        return mergeWithDefaults(JSON.parse(localRaw) as Partial<SiteContent>);
      }
    } catch {
      // ignore
    }
    return mergeWithDefaults(bundledContent as unknown as Partial<SiteContent>);
  });
  const [loading, setLoading] = useState(true);
  const [serverReachable, setServerReachable] = useState(true);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = (await res.json()) as Partial<SiteContent>;
      setContent(mergeWithDefaults(data));
      setServerReachable(true);
    } catch {
      setServerReachable(false);
      try {
        const localRaw = localStorage.getItem(LOCAL_CONTENT_FALLBACK_KEY);
        if (localRaw) {
          setContent(mergeWithDefaults(JSON.parse(localRaw) as Partial<SiteContent>));
        }
      } catch {
        // ignore
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  return (
    <ContentContext.Provider value={{ content, loading, serverReachable, setContent, refreshContent }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return ctx;
};
