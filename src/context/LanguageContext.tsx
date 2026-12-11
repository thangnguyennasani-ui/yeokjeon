import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, TranslationSchema } from '../i18n/translations';
import { useContent } from './ContentContext';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationSchema;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = 'halmaek_lang';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { content } = useContent();
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as string | null;
      if (saved === 'CN') {
        // legacy: Chinese was replaced by Korean
        return 'KR';
      }
      if (saved === 'VN' || saved === 'EN' || saved === 'KR') {
        return saved as Language;
      }
    } catch {
      // ignore storage errors
    }
    return 'VN';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = language === 'VN' ? 'vi' : language === 'KR' ? 'ko' : 'en';
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: content.i18n[language] }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
