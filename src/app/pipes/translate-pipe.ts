import { inject, Pipe, PipeTransform } from '@angular/core';
import { LocaleService } from '../services/locale-service';
import { TranslationService } from '../services/translation-service';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly ts = inject(TranslationService);
  private readonly localeService = inject(LocaleService);

  transform(key: string, params?: Record<string, string>): string {
    if (key == null) return '';
    return this.ts.translate(key, this.localeService.locale(), params);
  }
}
