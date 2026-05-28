import { TestBed } from '@angular/core/testing';

import { LocaleService } from './locale-service';

describe('LocaleService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should default to en_US when no locale in localStorage', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);
    expect(service.locale()).toBe('en_US');
  });

  it('should restore saved locale from localStorage', () => {
    localStorage.setItem('locale', 'es_ES');
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);
    expect(service.locale()).toBe('es_ES');
  });

  it('should restore es_MX from localStorage', () => {
    localStorage.setItem('locale', 'es_MX');
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);
    expect(service.locale()).toBe('es_MX');
  });

  it('should setLocale to es_ES and persist', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);

    service.setLocale('es_ES');

    expect(service.locale()).toBe('es_ES');
    expect(localStorage.getItem('locale')).toBe('es_ES');
  });

  it('should setLocale to es_MX and persist', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);

    service.setLocale('es_MX');

    expect(service.locale()).toBe('es_MX');
    expect(localStorage.getItem('locale')).toBe('es_MX');
  });

  it('should default to en_US for invalid stored value', () => {
    localStorage.setItem('locale', 'fr_FR');
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);
    expect(service.locale()).toBe('en_US');
  });

  it('should be created', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LocaleService);
    expect(service).toBeTruthy();
  });
});
