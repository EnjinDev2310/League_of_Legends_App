import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { IChampionDetail } from '../models/ichampion-detail';
import { catchError, map, of, shareReplay, switchMap, tap, timestamp } from 'rxjs';
import { IChampionSummary } from '../models/ichampion-summary';
import { IChampionCard } from '../models/ichampion-card';
import { IChampionDetailResponse } from '../models/ichampion-detail-response';
import { IChampionListResponse } from '../models/ichampion-list-response';
import { IChampionDetailView } from '../models/ichampion-detail-view';
import { IChampionSkin } from '../models/ichampion-skin';
import { ISkinView } from '../models/iskin-view';

@Injectable({
  providedIn: 'root',
})
export class DataDragonService {
  private readonly http = inject(HttpClient);
  private readonly platformid = inject(PLATFORM_ID);
  private readonly isbrowser = isPlatformBrowser(this.platformid);

  private readonly BASE_URL = 'https://ddragon.leagueoflegends.com';
  private readonly CDN_URL = 'https://ddragon.leagueoflegends.com/cdn';
  private readonly LOCALE = 'en_US';
  private readonly STORAGE_KEY_VERSION = 'lol-version';
  private readonly STORAGE_KEY_CHAMPIONS = 'lol-champions';

  private version$: ReturnType<typeof this.fetchVersion> | null = null;
  private championsCache = new Map<string, IChampionDetail>();

  getVersion() {
    if (!this.version$) {
      this.version$ = this.fetchVersion().pipe(
        shareReplay({ bufferSize: 1, refCount: true }),
      );
    }
    return this.version$
  }
  private fetchVersion() {
    return this.http.get<string[]>(`${this.BASE_URL}/api/versions.json`).pipe(
      map(versions => versions[0]),
      tap(version => this.cacheVersion(version)),
      catchError(() => {
        const cached = this.getCachedVersion();
        if (cached) return of(cached);
        return of('15.16.1');
      })
    )
  }
  private cacheVersion(version: string): void {
    if (!this.isbrowser) return
    try {
      localStorage.setItem(this.STORAGE_KEY_VERSION, JSON.stringify({
        version,
        timestamp: Date.now(),
      }));
    } catch { }
  }

  private getCachedVersion(): string | null {
    if (!this.isbrowser) return null;
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_VERSION);
      if (!raw) return null;
      const { version, timestamp } = JSON.parse(raw);
      if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
        return version
      }
      return null;
    } catch { return null }
  }
  getChampionList() {
    return this.getVersion().pipe(
      switchMap(version => this.fetchChampionList(version))
    );
  };
  private fetchChampionList(version: string) {
    const cached = this.getCachedChampionList(version);
    if (cached) return of(cached);

    return this.http.get<IChampionListResponse>(
      `${this.CDN_URL}/${version}/data/${this.LOCALE}/champion.json`
    ).pipe(
      map(res => Object.values(res.data)),
      tap(list => this.cacheChampionList(version, list)),
      catchError(() => {
        const fallback = this.getCachedChampionList(version);
        if (fallback) return of(fallback);
        throw new Error("No se pudo obtener la lista de campeones");
      }),
    );
  }

  private cacheChampionList(version: string, list: IChampionSummary[]): void {
    if (!this.isbrowser) return;
    try {
      localStorage.setItem(
        `${this.STORAGE_KEY_CHAMPIONS}-${version}`,
        JSON.stringify(list),
      );
    } catch { }
  }
  private getCachedChampionList(version: string): IChampionSummary[] | null {
    if (!this.isbrowser) return null;
    try {
      const raw = localStorage.getItem(`${this.STORAGE_KEY_CHAMPIONS}-${version}`);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null }
  }

  getChampionDetail(championId: string) {
    return this.getVersion().pipe(
      switchMap(version => this.fetchChampionDetail(version, championId)),
    );
  }
  private fetchChampionDetail(version: string, championId: string) {
    const cached = this.championsCache.get(championId);
    if (cached) return of(cached);

    const url = `${this.CDN_URL}/${version}/data/${this.LOCALE}/champion/${championId}.json`;

    return this.http.get<IChampionDetailResponse>(url).pipe(
      map(res => res.data[championId]),
      tap(detail => this.championsCache.set(championId, detail)),
      catchError(() => {
        throw new Error(`No se encontró al campeón: ${championId}`);
      }),
    );
  }
  toChampionCard(summary: IChampionSummary): IChampionCard {
    return {
      id: summary.id,
      name: summary.name,
      title: summary.title,
      blurb: summary.blurb,
      iconUrl: this.getChampionIconUrl(summary.image.full),
      splashUrl: this.getChampionSplashUrl(summary.id, 0),
    };
  }
  toChampionDetailView(detail: IChampionDetail): IChampionDetailView {
    return {
      id: detail.id,
      name: detail.name,
      title: detail.title,
      lore: detail.lore,
      splashUrl: this.getChampionSplashUrl(detail.id, 0),
      iconUrl: this.getChampionIconUrl(detail.image.full),
      skins: detail.skins
        .filter(s => s.num !== 0)
        .map(s => this.toSkinView(detail.id, s)),
    };
  }

  private toSkinView(championId: string, skin: IChampionSkin): ISkinView {
    return {
      num: skin.num,
      name: skin.name === 'default' ? 'Clásica' : skin.name,
      splashUrl: this.getChampionSplashUrl(championId, skin.num),
      loadingUrl: this.getChampionLoadingUrl(championId, skin.num),
      isDefault: skin.num === 0,
      chromas: skin.chromas,
    };
  }

  getChampionIconUrl(fileName: string): string {
    const version = this.getCachedVersion() ?? '15.16.1';
    return `${this.CDN_URL}/${version}/img/champion/${fileName}`;
  }
  getChampionSplashUrl(championId: string, skinNum: number): string {
    return `${this.BASE_URL}/cdn/img/champion/splash/${championId}_${skinNum}.jpg`
  }
  getChampionLoadingUrl(championId: string, skinNum: number): string {
    return `${this.BASE_URL}/cdn/img/champion/loading/${championId}_${skinNum}.jpg`
  }
  preloadForSsr(): Promise<IChampionSummary[]> {
    return new Promise((resolve, reject) => {
      this.getChampionList().subscribe({
        next: (list) => resolve(list),
        error: (err) => reject(err),
      });
    });
  }

}
