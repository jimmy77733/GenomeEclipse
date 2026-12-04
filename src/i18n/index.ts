import i18n from 'i18next';
import type { Localized } from '../data/types';
import { en } from './en';
import { zhTW } from './zh-TW';

void i18n.init({
  lng: 'en',
  fallbackLng: 'en',
  initImmediate: false,
  resources: {
    en: { translation: en },
    'zh-TW': { translation: zhTW },
  },
  interpolation: { escapeValue: false },
});

export function t(key: string): string {
  return i18n.t(key);
}

export function onLanguage(listener: () => void): () => void {
  i18n.on('languageChanged', listener);
  return () => i18n.off('languageChanged', listener);
}

export function setLanguage(code: 'en' | 'zh-TW') {
  void i18n.changeLanguage(code);
}

export function currentLanguage(): 'en' | 'zh-TW' {
  return i18n.language.startsWith('zh') ? 'zh-TW' : 'en';
}

export function localized(text: Localized): string {
  const lang = currentLanguage();
  return text[lang] || text.en || text['zh-TW'] || '';
}

export function levelName(level: number | null): string {
  if (level === null) return t('level.unrated');
  return t(`level.${level}`);
}
