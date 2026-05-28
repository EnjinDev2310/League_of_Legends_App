import { Component, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ChampionStore } from '../../store/champion-store';
import { ChampionImagePipe } from '../../pipes/champion-image-pipe';
import { TranslatePipe } from '../../pipes/translate-pipe';

@Component({
  selector: 'app-champion-detail',
  imports: [ChampionImagePipe, TranslatePipe],
  templateUrl: './champion-detail.html',
  styleUrl: './champion-detail.css',
})
export class ChampionDetail implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(ChampionStore);

  readonly champion = this.store.selectedChampion;
  readonly loading = this.store.loadingDetail;
  readonly error = this.store.error;

  // Carousel state
  readonly currentIndex = signal(0);
  readonly isHovering = signal(false);
  private autoSlideTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      if (this.champion()) this.currentIndex.set(0);
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.store.loadChampionDetail(id);
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    this.store.cancelLoad();
    this.store.clearSelection();
    this.stopAutoSlide();
  }

  goToSkin(index: number): void {
    this.currentIndex.set(index);
    this.resetAutoSlide();
  }

  onCarouselEnter(): void {
    this.isHovering.set(true);
    this.stopAutoSlide();
  }

  onCarouselLeave(): void {
    this.isHovering.set(false);
    this.startAutoSlide();
  }

  private startAutoSlide(): void {
    if (this.autoSlideTimer) return;
    this.autoSlideTimer = setInterval(() => {
      this.currentIndex.update(i => {
        const total = this.champion()?.skins.length ?? 0;
        return total > 0 ? (i + 1) % total : 0;
      });
    }, 2000);
  }

  private stopAutoSlide(): void {
    if (this.autoSlideTimer) {
      clearInterval(this.autoSlideTimer);
      this.autoSlideTimer = null;
    }
  }

  private resetAutoSlide(): void {
    this.stopAutoSlide();
    this.startAutoSlide();
  }
}
