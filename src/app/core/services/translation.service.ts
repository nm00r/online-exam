import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { AR_TRANSLATIONS } from '../i18n/ar';
import { EN_TRANSLATIONS } from '../i18n/en';

export type AppLang = 'en' | 'ar';

const STORAGE_KEY = 'lang';

const DICTIONARIES: Record<AppLang, Record<string, any>> = {
  en: EN_TRANSLATIONS,
  ar: AR_TRANSLATIONS,
};

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  readonly lang = signal<AppLang>('en');
  readonly isRtl = computed(() => this.lang() === 'ar');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') {
        this.applyLanguage(saved);
      } else {
        this.applyLanguage('en');
      }
    }
  }

  setLang(lang: AppLang): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(STORAGE_KEY, lang);
    }
    this.applyLanguage(lang);
  }

  toggleLang(): void {
    this.setLang(this.lang() === 'en' ? 'ar' : 'en');
  }

  t(key: string, params?: Record<string, string | number>): string {
    const dict = DICTIONARIES[this.lang()];
    const raw = this.resolveKey(dict, key) ?? this.resolveKey(DICTIONARIES.en, key) ?? key;

    if (!params) return raw;
    return Object.entries(params).reduce(
      (acc, [paramKey, value]) => acc.replaceAll(`{{${paramKey}}}`, String(value)),
      raw
    );
  }

  private applyLanguage(lang: AppLang): void {
    this.lang.set(lang);
    const root = this.document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }

  private resolveKey(obj: Record<string, any>, path: string): string | undefined {
    const result = path.split('.').reduce<any>((acc, part) => acc?.[part], obj);
    return typeof result === 'string' ? result : undefined;
  }
}
