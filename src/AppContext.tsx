import { createContext, useContext } from 'react';

export interface RfqPrefill {
  product?: string;
  quantity?: string;
  category?: string;
  note?: string;
}

export interface AppContextValue {
  openRfq: (prefill?: RfqPrefill) => void;
  showToast: (message: string) => void;
  basketCount: number;
  addToBasket: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppContext.Provider');
  return ctx;
}
