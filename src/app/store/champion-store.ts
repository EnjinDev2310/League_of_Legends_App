import { inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { DataDragonService } from '../services/data-dragon-service';
import { IChampionCard } from '../models/ichampion-card';
import { IChampionDetailView } from '../models/ichampion-detail-view';

@Injectable({
  providedIn: 'root',
})
export class ChampionStore {
  private dd = inject(DataDragonService)

  readonly champions = signal<IChampionCard[]>([]);
  readonly selectedChampion = signal<IChampionDetailView | null>(null);
  readonly loadingList = signal(true);
  readonly loadingDetail = signal(false);
  readonly error = signal<string | null>(null)

  private detailSubscription: Subscription | null = null;

  loadChampions(): void {
    this.loadingList.set(true);
    this.error.set(null);

    this.dd.getChampionList().subscribe({
      next: (list) => {
        this.champions.set(list.map(c => this.dd.toChampionCard(c)));
        this.loadingList.set(false)
      },
      error: (err) => {
        this.error.set(`Error al cargar Campeones: ${err.message}`);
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
          this.error.set(`Error al cargar ${id}: ${err.message ?? err}`);
        } finally {
          this.loadingDetail.set(false);
        }
      },
      error: (err) => {
        this.error.set(`Error al cargar ${id}: ${err.message}`);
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
