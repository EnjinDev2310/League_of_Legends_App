import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IChampionDetail } from '../models/ichampion-detail';
import { catchError, firstValueFrom, map, of, shareReplay, switchMap, tap } from 'rxjs';
import { IChampionSummary } from '../models/ichampion-summary';
import { IChampionCard } from '../models/ichampion-card';
import { IChampionDetailResponse } from '../models/ichampion-detail-response';
import { IChampionListResponse } from '../models/ichampion-list-response';
import { IChampionDetailView } from '../models/ichampion-detail-view';
import { IChampionSkin } from '../models/ichampion-skin';
import { ISkinView } from '../models/iskin-view';
import { CacheService } from './cache-service';
import { LocaleService } from './locale-service';
import { TranslationService } from './translation-service';

@Injectable({
  providedIn: 'root',
})
export class DataDragonService {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(CacheService);
  private readonly localeService = inject(LocaleService);
  private readonly ts = inject(TranslationService);

  private readonly BASE_URL = 'https://ddragon.leagueoflegends.com';
  private readonly CDN_URL = 'https://ddragon.leagueoflegends.com/cdn';
  private readonly VERSION_KEY = 'lol-version';
  private readonly CHAMPIONS_KEY_PREFIX = 'lol-champions';
  private readonly DETAIL_KEY_PREFIX = 'champion-detail';

  private version$: ReturnType<typeof this.fetchVersion> | null = null;

  getVersion() {
    if (!this.version$) {
      this.version$ = this.fetchVersion().pipe(
        shareReplay(1),
      );
    }
    return this.version$
  }
  private fetchVersion() {
    return this.http.get<string[]>(`${this.BASE_URL}/api/versions.json`).pipe(
      map(versions => versions[0]),
      tap(version => {
        const oldVersion = this.getCachedVersion();
        if (oldVersion && oldVersion !== version) {
          this.cache.invalidateByVersion(oldVersion);
        }
        this.cacheVersion(version);
      }),
      catchError(() => {
        const cached = this.getCachedVersion();
        if (cached) return of(cached);
        return of('15.16.1');
      })
    )
  }
  private cacheVersion(version: string): void {
    this.cache.set(this.VERSION_KEY, { version, timestamp: Date.now() }, version);
  }

  private getCachedVersion(): string | null {
    const cached = this.cache.get<{ version: string; timestamp: number }>(this.VERSION_KEY)
    if (!cached) return null;
    if (Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) return cached.version;
    return null;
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
      `${this.CDN_URL}/${version}/data/${this.localeService.locale()}/champion.json`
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
    this.cache.set(`${this.CHAMPIONS_KEY_PREFIX}-${version}-${this.localeService.locale()}`, list, version);
  }

  private getCachedChampionList(version: string): IChampionSummary[] | null {
    return this.cache.get<IChampionSummary[]>(`${this.CHAMPIONS_KEY_PREFIX}-${version}-${this.localeService.locale()}`);
  }

  getChampionDetail(championId: string) {
    return this.getVersion().pipe(
      switchMap(version => this.fetchChampionDetail(version, championId)),
    );
  }
  private fetchChampionDetail(version: string, championId: string) {
    const cached = this.getCachedChampionDetail(championId)
    if (cached) return of(cached);

    const url = `${this.CDN_URL}/${version}/data/${this.localeService.locale()}/champion/${championId}.json`

    return this.http.get<IChampionDetailResponse>(url).pipe(
      map(res => res.data[championId]),
      tap(detail => this.cacheChampionDetail(championId, detail, version)),
      catchError(() => {
        throw new Error(`No se encontro al campeon: ${championId}`);;
      }),
    );
  }

  private cacheChampionDetail(championId: string, detail: IChampionDetail, version: string): void {
    this.cache.set(`${this.DETAIL_KEY_PREFIX}-${championId}-${this.localeService.locale()}`, detail, version);
  }

  private getCachedChampionDetail(championId: string): IChampionDetail | null {
    return this.cache.get<IChampionDetail>(`${this.DETAIL_KEY_PREFIX}-${championId}-${this.localeService.locale()}`);
  }

  toChampionCard(summary: IChampionSummary): IChampionCard {
    return {
      id: summary.id,
      name: summary.name,
      title: summary.title,
      blurb: summary.blurb,
      iconUrl: summary.image.full,
      splashUrl: this.getChampionSplashUrl(summary.id, 0),
    };
  }

  async toChampionDetailView(detail: IChampionDetail): Promise<IChampionDetailView> {
    const results = await Promise.all(
      detail.skins.map(async (skin) => {
        const skinView = this.toSkinView(detail.id, skin);
        const exists = await this.imageExists(skinView.splashUrl);
        return exists ? skinView : null;
      })
    );
    const validSkins = results.filter((s): s is ISkinView => s !== null);

    return {
      id: detail.id,
      name: detail.name,
      title: detail.title,
      lore: detail.lore,
      splashUrl: this.getChampionSplashUrl(detail.id, 0),
      iconUrl: detail.image.full,
      skins: validSkins,
    };
  }

  private async imageExists(url: string): Promise<boolean> {
    try {
      const res = await firstValueFrom(
        this.http.head(url, { observe: 'response' })
      );
      return res.status >= 200 && res.status < 400;
    } catch {
      return false;
    }
  }

  private toSkinView(championId: string, skin: IChampionSkin): ISkinView {
    return {
      num: skin.num,
      name: skin.name === 'default' ? this.ts.translate('SKIN_CLASSIC', this.localeService.locale()) : skin.name,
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
