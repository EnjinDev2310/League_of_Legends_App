import { computed, inject, Injectable, Signal } from '@angular/core';
import type { Locale } from './locale-service';
import { LocaleService } from './locale-service';

export type TranslationMap = Record<string, Record<Locale, string>>;

const TRANSLATIONS: TranslationMap = {
  NAV_TITLE: {
    en_US: 'League of Legends',
    es_ES: 'League of Legends',
    es_MX: 'League of Legends',
  },
  NAV_CHAMPIONS: {
    en_US: 'Champions',
    es_ES: 'Campeones',
    es_MX: 'Campeones',
  },
  HOME_WELCOME: {
    en_US: 'Welcome to my League of Legends App',
    es_ES: 'Bienvenido a mi aplicación de League of Legends',
    es_MX: 'Bienvenido a mi aplicación de League of Legends',
  },
  HOME_DESCRIPTION: {
    en_US:
      'Explore all champions, their lore, skins, and splash arts.',
    es_ES:
      'Explora todos los campeones, sus historias, aspectos y splash arts.',
    es_MX:
      'Explora todos los campeones, sus historias, aspectos y splash arts.',
  },
  HOME_VIEW_CHAMPIONS: {
    en_US: 'View Champions',
    es_ES: 'Ver Campeones',
    es_MX: 'Ver Campeones',
  },
  CHAMPIONS_TITLE: {
    en_US: 'Champions',
    es_ES: 'Campeones',
    es_MX: 'Campeones',
  },
  CHAMPIONS_LOADING: {
    en_US: 'Loading champions...',
    es_ES: 'Cargando campeones...',
    es_MX: 'Cargando campeones...',
  },
  CHAMPIONS_ERROR: {
    en_US: 'Error loading champions: {message}',
    es_ES: 'Error al cargar campeones: {message}',
    es_MX: 'Error al cargar campeones: {message}',
  },
  DETAIL_LOADING: {
    en_US: 'Loading champion details...',
    es_ES: 'Cargando detalles del campeón...',
    es_MX: 'Cargando detalles del campeón...',
  },
  DETAIL_ERROR: {
    en_US: 'Error loading {id}: {message}',
    es_ES: 'Error al cargar {id}: {message}',
    es_MX: 'Error al cargar {id}: {message}',
  },
  FOOTER_MADE_BY: {
    en_US: 'Made by',
    es_ES: 'Hecho por',
    es_MX: 'Hecho por',
  },
  SKIN_CLASSIC: {
    en_US: 'Classic',
    es_ES: 'Clásica',
    es_MX: 'Clásica',
  },
  DETAIL_SKINS_LABEL: {
    en_US: 'Skins',
    es_ES: 'Aspectos',
    es_MX: 'Aspectos',
  },
};

@Injectable({
  providedIn: 'root',
})
export class TranslationService {
  private readonly localeService = inject(LocaleService);

  readonly translations: Signal<Record<string, string>> = computed(() =>
    this.currentTranslations(this.localeService.locale()),
  );

  translate(key: string, locale: Locale, params?: Record<string, string>): string {
    const value = TRANSLATIONS[key]?.[locale];
    if (value == null) return key;
    if (!params) return value;
    return Object.entries(params).reduce(
      (acc, [param, val]) => acc.replace(`{${param}}`, val),
      value,
    );
  }

  currentTranslations(locale: Locale): Record<string, string> {
    const result: Record<string, string> = {};
    for (const key of Object.keys(TRANSLATIONS)) {
      result[key] = this.translate(key, locale);
    }
    return result;
  }
}
