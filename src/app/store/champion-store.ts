import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { Subscription } from 'rxjs';
import { DataDragonService } from '../services/data-dragon-service';
import { LocaleService } from '../services/locale-service';
import { TranslationService } from '../services/translation-service';
import { IChampionCard } from '../models/ichampion-card';
import { IChampionDetailView } from '../models/ichampion-detail-view';

@Injectable({
  providedIn: 'root',
})
export class ChampionStore {
  private dd = inject(DataDragonService);
  private readonly localeService = inject(LocaleService);
  private readonly ts = inject(TranslationService);

  readonly champions = signal<IChampionCard[]>([]);
  readonly selectedChampion = signal<IChampionDetailView | null>(null);
  readonly loadingList = signal(true);
  readonly loadingDetail = signal(false);
  readonly error = signal<string | null>(null)

  private detailSubscription: Subscription | null = null;

  constructor() {
    effect(() => {
      this.localeService.locale(); // track locale changes
      this.clearSelection();
      if (untracked(() => this.champions().length > 0)) {
        this.loadChampions();
      }
    });
  }

  loadChampions(): void {
    this.loadingList.set(true);
    this.error.set(null);

    this.dd.getChampionList().subscribe({
      next: (list) => {
        this.champions.set(list.map(c => this.dd.toChampionCard(c)));
        this.loadingList.set(false)
      },
      error: (err) => {
        this.error.set(this.ts.translate('CHAMPIONS_ERROR', this.localeService.locale(), { message: err.message }));
        this.loadingList.set(false);
      },
    });
  }
  loadChampionDetail(id: string): void {
    this.cancelLoad();
    this.loadingDetail.set(true);
    this.error.set(null);

    this.detailSubscription = this.dd.getChampionDetail(id).subscribe({
      next: async (detail) => {
        try {
          const view = await this.dd.toChampionDetailView(detail);
          this.selectedChampion.set(view);
        } catch (err: any) {
          this.error.set(this.ts.translate('DETAIL_ERROR', this.localeService.locale(), { id, message: err.message ?? err }));
        } finally {
          this.loadingDetail.set(false);
        }
      },
      error: (err) => {
        this.error.set(this.ts.translate('DETAIL_ERROR', this.localeService.locale(), { id, message: err.message }));
        this.loadingDetail.set(false);
      },
    });
  }

  cancelLoad(): void {
    this.detailSubscription?.unsubscribe();
    this.detailSubscription = null;
  }

  clearSelection(): void {
    this.selectedChampion.set(null);
  }
}
