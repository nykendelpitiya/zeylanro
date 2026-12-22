export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AUD' | 'INR' | 'LKR';

export interface CurrencyOption {
  readonly code: CurrencyCode;
  readonly symbol: string;
  readonly name: string;
  /** Approximate exchange rate relative to 1 USD for instant client-side estimates */
  readonly rateFromUsd: number;
}

export const CURRENCY_OPTIONS: readonly CurrencyOption[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rateFromUsd: 1 },
  { code: 'EUR', symbol: '€', name: 'Euro', rateFromUsd: 0.92 },
  { code: 'GBP', symbol: '£', name: 'British Pound', rateFromUsd: 0.79 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rateFromUsd: 1.54 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateFromUsd: 84.5 },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee', rateFromUsd: 295 },
] as const;

export const CURRENCY_MAP: Record<CurrencyCode, CurrencyOption> = {
  USD: CURRENCY_OPTIONS[0]!,
  EUR: CURRENCY_OPTIONS[1]!,
  GBP: CURRENCY_OPTIONS[2]!,
  AUD: CURRENCY_OPTIONS[3]!,
  INR: CURRENCY_OPTIONS[4]!,
  LKR: CURRENCY_OPTIONS[5]!,
};

export type LanguageCode = 'en' | 'de' | 'fr' | 'ru' | 'zh' | 'si' | 'ta';

export interface LanguageOption {
  readonly code: LanguageCode;
  readonly shortLabel: string;
  readonly nativeName: string;
  readonly englishName: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French' },
  { code: 'ru', shortLabel: 'RU', nativeName: 'Русский', englishName: 'Russian' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文', englishName: 'Chinese' },
  { code: 'si', shortLabel: 'SI', nativeName: 'සිංහල', englishName: 'Sinhala' },
  { code: 'ta', shortLabel: 'TA', nativeName: 'தமிழ்', englishName: 'Tamil' },
] as const;

export const LANGUAGE_MAP: Record<LanguageCode, LanguageOption> = {
  en: LANGUAGE_OPTIONS[0]!,
  de: LANGUAGE_OPTIONS[1]!,
  fr: LANGUAGE_OPTIONS[2]!,
  ru: LANGUAGE_OPTIONS[3]!,
  zh: LANGUAGE_OPTIONS[4]!,
  si: LANGUAGE_OPTIONS[5]!,
  ta: LANGUAGE_OPTIONS[6]!,
};

export function isValidCurrency(value: string): value is CurrencyCode {
  return value in CURRENCY_MAP;
}

export function isValidLanguage(value: string): value is LanguageCode {
  return value in LANGUAGE_MAP;
}
