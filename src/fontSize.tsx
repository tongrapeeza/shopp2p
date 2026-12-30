import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type FontSize = 'sm' | 'md' | 'lg';

export const FONT_SIZE_PX: Record<FontSize, number> = {
  sm: 17,
  md: 19,
  lg: 21,
};

const STORAGE_KEY = 'shopp2p_fontsize';

interface FontSizeValue {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
}

const FontSizeContext = createContext<FontSizeValue | null>(null);

function detectFontSize(): FontSize {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved;
  } catch {
    // localStorage can be unavailable in hardened browsers
  }
  try {
    const adminRaw = localStorage.getItem('shopp2p_admin_data_v1');
    if (adminRaw) {
      const preferred = JSON.parse(adminRaw)?.settings?.defaultFontSize;
      if (preferred === 'sm' || preferred === 'md' || preferred === 'lg') return preferred;
    }
  } catch {
    // ignore malformed admin data
  }
  return 'md';
}

/**
 * Typography is expressed in rem, so switching the root font-size scales all text
 * without changing layout widths, images or spacing. The default (md = 19px) is
 * deliberately larger than the browser's 16px default.
 */
export function FontSizeProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSize>(() => detectFontSize());

  const setFontSize = useCallback((next: FontSize) => {
    setFontSizeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.font = fontSize;
    root.style.fontSize = `${FONT_SIZE_PX[fontSize]}px`;
  }, [fontSize]);

  const value = useMemo(() => ({ fontSize, setFontSize }), [fontSize, setFontSize]);

  return <FontSizeContext.Provider value={value}>{children}</FontSizeContext.Provider>;
}

export function useFontSize() {
  const ctx = useContext(FontSizeContext);
  if (!ctx) throw new Error('useFontSize must be used inside FontSizeProvider');
  return ctx;
}
