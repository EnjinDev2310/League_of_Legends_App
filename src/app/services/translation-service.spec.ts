import { TestBed } from '@angular/core/testing';

import { LocaleService } from './locale-service';
import { TranslationService } from './translation-service';

describe('TranslationService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should return translation for known key in en_US', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);
    expect(service.translate('NAV_TITLE', 'en_US')).toBe('League of Legends');
  });

  it('should return translation for known key in es_ES', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);
    expect(service.translate('NAV_CHAMPIONS', 'es_ES')).toBe('Campeones');
  });

  it('should return translation for known key in es_MX', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);
    expect(service.translate('NAV_CHAMPIONS', 'es_MX')).toBe('Campeones');
  });

  it('should return key as fallback for unknown key', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);
    expect(service.translate('UNKNOWN_KEY', 'en_US')).toBe('UNKNOWN_KEY');
  });

  it('should reflect locale changes via translations signal', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);
    const localeService = TestBed.inject(LocaleService);

    expect(service.translations()['NAV_CHAMPIONS']).toBe('Champions');

    localeService.setLocale('es_ES');

    expect(service.translations()['NAV_CHAMPIONS']).toBe('Campeones');
  });

  it('should return all translations for a locale via currentTranslations', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);

    const en = service.currentTranslations('en_US');
    expect(en['NAV_TITLE']).toBe('League of Legends');
    expect(en['HOME_VIEW_CHAMPIONS']).toBe('View Champions');
    expect(en['SKIN_CLASSIC']).toBe('Classic');

    const es = service.currentTranslations('es_ES');
    expect(es['HOME_VIEW_CHAMPIONS']).toBe('Ver Campeones');
    expect(es['SKIN_CLASSIC']).toBe('Clásica');
  });

  it('should be created', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TranslationService);
    expect(service).toBeTruthy();
  });
});
