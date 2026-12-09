import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createDefaultContent, migrateBookingLayout, SiteContent } from '../data/defaultContent';
import bundledContent from '../../data/content.json';

export const LOCAL_CONTENT_FALLBACK_KEY = 'halmaek_local_content_v2';
const LEGACY_LOCAL_CONTENT_KEY = 'halmaek_local_content_v1';

interface ContentContextValue {
  content: SiteContent;
  loading: boolean;
  serverReachable: boolean;
  setContent: React.Dispatch<React.SetStateAction<SiteContent>>;
  refreshContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

function mergeBookingPage(
  def: SiteContent['i18n']['VN']['bookingPage'],
  inc?: Partial<SiteContent['i18n']['VN']['bookingPage']>
): SiteContent['i18n']['VN']['bookingPage'] {
  if (!inc) return def;
  return {
    ...def,
    ...inc,
    form: { ...def.form, ...(inc.form || {}) },
    map: { ...def.map, ...(inc.map || {}) },
    errors: { ...def.errors, ...(inc.errors || {}) },
    success: { ...def.success, ...(inc.success || {}) },
    disabledNotice: { ...def.disabledNotice, ...(inc.disabledNotice || {}) },
    process: {
      ...def.process,
      ...(inc.process || {}),
      steps:
        Array.isArray(inc.process?.steps) && inc.process.steps.length > 0
          ? inc.process.steps
          : def.process.steps,
    },
    cancellation: {
      ...def.cancellation,
      ...(inc.cancellation || {}),
      items:
        Array.isArray(inc.cancellation?.items) && inc.cancellation.items.length > 0
          ? inc.cancellation.items
          : def.cancellation.items,
    },
    lookupModal: { ...def.lookupModal, ...(inc.lookupModal || {}) },
  };
}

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
      VN: {
        ...defaults.i18n.VN,
        ...(clean.i18n?.VN || {}),
        bookingPage: mergeBookingPage(defaults.i18n.VN.bookingPage, clean.i18n?.VN?.bookingPage),
      },
      EN: {
        ...defaults.i18n.EN,
        ...(clean.i18n?.EN || {}),
        bookingPage: mergeBookingPage(defaults.i18n.EN.bookingPage, clean.i18n?.EN?.bookingPage),
      },
      CN: {
        ...defaults.i18n.CN,
        ...(clean.i18n?.CN || {}),
        bookingPage: mergeBookingPage(defaults.i18n.CN.bookingPage, clean.i18n?.CN?.bookingPage),
      },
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
    booking: migrateBookingLayout(
      {
        ...defaults.booking,
        ...(clean.booking || {}),
        layoutVersion: clean.booking ? (clean.booking.layoutVersion ?? 1) : defaults.booking.layoutVersion,
        openingHours: {
          ...defaults.booking.openingHours,
          ...(clean.booking?.openingHours || {}),
        },
        floors:
          clean.booking?.floors && clean.booking.floors.length > 0
            ? clean.booking.floors
            : defaults.booking.floors,
        successMessage: {
          ...defaults.booking.successMessage,
          ...(clean.booking?.successMessage || {}),
        },
        disabledMessage: {
          ...defaults.booking.disabledMessage,
          ...(clean.booking?.disabledMessage || {}),
        },
        emailTemplates: {
          VN: { ...defaults.booking.emailTemplates.VN, ...(clean.booking?.emailTemplates?.VN || {}) },
          EN: { ...defaults.booking.emailTemplates.EN, ...(clean.booking?.emailTemplates?.EN || {}) },
          CN: { ...defaults.booking.emailTemplates.CN, ...(clean.booking?.emailTemplates?.CN || {}) },
        },
        notifications: {
          ...defaults.booking.notifications,
          ...(clean.booking?.notifications || {}),
        },
      },
      defaults.booking
    ).booking,
    meta: {
      ...defaults.meta,
      ...(clean.meta || {}),
    },
  };
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(() => {
    try {
      localStorage.removeItem(LEGACY_LOCAL_CONTENT_KEY);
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
