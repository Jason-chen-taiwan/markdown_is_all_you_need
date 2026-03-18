import { en, type TranslationKey } from './en';
import { zhTW } from './zh-TW';
import { useSettingsStore } from '@/stores/settingsStore';

const translations = {
  en,
  'zh-TW': zhTW,
} as const;

export type Locale = keyof typeof translations;

export function t(key: TranslationKey): string {
  const locale = useSettingsStore.getState().locale;
  return translations[locale]?.[key] ?? translations.en[key] ?? key;
}

export function useT() {
  const locale = useSettingsStore((s) => s.locale);
  return (key: TranslationKey): string => {
    return translations[locale]?.[key] ?? translations.en[key] ?? key;
  };
}

export type { TranslationKey };
