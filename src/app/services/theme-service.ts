import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal, WritableSignal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly isDark: WritableSignal<boolean>;

  constructor() {
    const stored = this.isBrowser ? localStorage.getItem('theme') : null;
    this.isDark = signal(stored === 'dark');
    this.apply();
  }

  toggle(): void {
    this.isDark.update((v) => !v);
    this.persist();
    this.apply();
  }

  private apply(): void {
    if (!this.isBrowser) return;
    if (this.isDark()) {
      this.document.documentElement.classList.add('dark');
    } else {
      this.document.documentElement.classList.remove('dark');
    }
  }

  private persist(): void {
    if (!this.isBrowser) return;
    localStorage.setItem('theme', this.isDark() ? 'dark' : 'light');
  }
}
