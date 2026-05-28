import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal, WritableSignal } from '@angular/core';

export type Locale = 'en_US' | 'es_ES' | 'es_MX';

export interface LocaleInfo {
  value: Locale;
  label: string;
}

@Injectable({
  providedIn: 'root',
})
export class LocaleService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly LOCALES: readonly LocaleInfo[] = [
    { value: 'en_US', label: 'English (US)' },
    { value: 'es_ES', label: 'Español (España)' },
    { value: 'es_MX', label: 'Español (México)' },
  ];

  readonly locale: WritableSignal<Locale>;

  constructor() {
    const stored = this.isBrowser ? (localStorage.getItem('locale') as Locale | null) : null;
    const initial = stored && this.isValidLocale(stored) ? stored : 'en_US';
    this.locale = signal(initial);
  }

  setLocale(locale: Locale): void {
    this.locale.set(locale);
    if (this.isBrowser) {
      localStorage.setItem('locale', locale);
    }
  }

  private isValidLocale(value: string): value is Locale {
    return this.LOCALES.some((l) => l.value === value);
  }
}
