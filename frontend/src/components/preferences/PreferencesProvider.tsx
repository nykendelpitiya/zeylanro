'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  CURRENCY_MAP,
  isValidCurrency,
  isValidLanguage,
  type CurrencyCode,
  type LanguageCode,
} from './preferences-config';

const CURRENCY_STORAGE_KEY = 'zeylanro-currency';
const LANGUAGE_STORAGE_KEY = 'zeylanro-language';

const listeners = new Set<() => void>();

function subscribePreferences(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CURRENCY_STORAGE_KEY || e.key === LANGUAGE_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

function notifyPreferences() {
  listeners.forEach((listener) => listener());
}

function getCurrencySnapshot(): CurrencyCode {
  try {
    const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (saved && isValidCurrency(saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  return 'USD';
}

function getLanguageSnapshot(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && isValidLanguage(saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  return 'en';
}

const emptySubscribe = () => () => {};

interface PreferencesContextValue {
  currency: CurrencyCode;
  language: LanguageCode;
  mounted: boolean;
  setCurrency: (code: CurrencyCode) => void;
  setLanguage: (code: LanguageCode) => void;
  formatFromUsd: (amountUsd: number) => string;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const currency = useSyncExternalStore(
    subscribePreferences,
    getCurrencySnapshot,
    () => 'USD' as CurrencyCode
  );
  const language = useSyncExternalStore(
    subscribePreferences,
    getLanguageSnapshot,
    () => 'en' as LanguageCode
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
    notifyPreferences();
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    document.documentElement.lang = code;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
    notifyPreferences();
  }, []);

  const formatFromUsd = useCallback(
    (amountUsd: number): string => {
      const activeCode: CurrencyCode = mounted ? currency : 'USD';
      const config = CURRENCY_MAP[activeCode];
      const converted = Math.round(amountUsd * config.rateFromUsd);

      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: activeCode,
        maximumFractionDigits: 0,
      }).format(converted);
    },
    [currency, mounted]
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      currency,
      language,
      mounted,
      setCurrency,
      setLanguage,
      formatFromUsd,
    }),
    [currency, language, mounted, setCurrency, setLanguage, formatFromUsd]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
}
