import { TestBed } from '@angular/core/testing';

import { LocaleService } from '../services/locale-service';
import { TranslatePipe } from './translate-pipe';

describe('TranslatePipe', () => {
  let pipe: TranslatePipe;
  let localeService: LocaleService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    pipe = TestBed.runInInjectionContext(() => new TranslatePipe());
    localeService = TestBed.inject(LocaleService);
  });

  it('should translate known key in default locale', () => {
    expect(pipe.transform('NAV_CHAMPIONS')).toBe('Champions');
  });

  it('should return key as fallback for unknown key', () => {
    expect(pipe.transform('UNKNOWN_KEY')).toBe('UNKNOWN_KEY');
  });

  it('should handle null key gracefully', () => {
    expect(pipe.transform(null as unknown as string)).toBe('');
  });

  it('should handle undefined key gracefully', () => {
    expect(pipe.transform(undefined as unknown as string)).toBe('');
  });

  it('should reflect locale changes', () => {
    expect(pipe.transform('NAV_CHAMPIONS')).toBe('Champions');

    localeService.setLocale('es_ES');

    expect(pipe.transform('NAV_CHAMPIONS')).toBe('Campeones');
  });
});
