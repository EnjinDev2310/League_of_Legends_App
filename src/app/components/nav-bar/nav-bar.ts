import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../services/theme-service';
import { LocaleService } from '../../services/locale-service';
import type { Locale } from '../../services/locale-service';
import { TranslatePipe } from '../../pipes/translate-pipe';

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.css',
})
export class NavBar {
  private readonly themeService = inject(ThemeService);
  private readonly localeService = inject(LocaleService);

  readonly isDark = this.themeService.isDark;
  readonly locales = this.localeService.LOCALES;

  toggleTheme(): void {
    this.themeService.toggle();
  }

  setLocale(locale: Locale): void {
    this.localeService.setLocale(locale);
  }
}
