import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Lang = 'th' | 'en';

const STORAGE_KEY = 'shopp2p_lang';

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Pick the right string for the active language: tx(english, thai). */
  tx: (en: string, th: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

/**
 * Default language comes from the user's local environment:
 * 1) a previously saved choice in localStorage, otherwise
 * 2) the browser/OS locale (navigator.languages / navigator.language).
 * Thai locale -> Thai, every other locale -> English.
 */
export function detectDefaultLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'th' || saved === 'en') return saved;
  } catch {
    // localStorage can be unavailable in hardened browsers
  }
  try {
    // Admin can choose a site-wide default when the visitor has not picked a language yet.
    const adminRaw = localStorage.getItem('shopp2p_admin_data_v1');
    if (adminRaw) {
      const preferred = JSON.parse(adminRaw)?.settings?.defaultLanguage;
      if (preferred === 'th' || preferred === 'en') return preferred;
    }
  } catch {
    // ignore malformed admin data
  }
  try {
    const locales = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
    const first = String(locales[0] || 'en').toLowerCase();
    return first.startsWith('th') ? 'th' : 'en';
  } catch {
    return 'en';
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectDefaultLang());

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const tx = useCallback((en: string, th: string) => (lang === 'th' ? th : en), [lang]);

  const value = useMemo(() => ({ lang, setLang, tx }), [lang, setLang, tx]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
