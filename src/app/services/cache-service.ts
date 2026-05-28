import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ICacheEntry } from '../models/icache-entry';

@Injectable({
  providedIn: 'root',
})
export class CacheService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private memoryCache = new Map<String, ICacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const memory = this.memoryCache.get(key);
    if (memory) return memory.data as T;

    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const entry: ICacheEntry<T> = JSON.parse(raw);
      this.memoryCache.set(key, entry);
      return entry.data;
    } catch { return null }
  }
  set<T>(key: string, data: T, version: string): void {
    const entry: ICacheEntry<T> = { data, version, timestamp: Date.now() };

    this.memoryCache.set(key, entry);

    if (!this.isBrowser) return;
    try {
      localStorage.setItem(key, JSON.stringify(entry));

    } catch {
      this.evictOldest();
    }
  }
  invalidateByVersion(oldVersion: string): void {
    if (!this.isBrowser) return
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const entry = JSON.parse(raw);
        if (entry.version === oldVersion) {
          localStorage.removeItem(key);
          this.memoryCache.delete(key);
        }
      } catch { }
    }
  }
  private evictOldest(): void {
    let oldestKey = '';
    let oldestTime = Infinity;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const entry = JSON.parse(raw);
        if (entry.timestamp < oldestTime) {
          oldestTime = entry.timestamp;
          oldestKey = key;
        }
      } catch { continue; }
    }
    if (oldestKey) localStorage.removeItem(oldestKey);
  }
}
