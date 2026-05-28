import { Component, inject, OnInit } from '@angular/core';
import { ChampionStore } from '../../store/champion-store';
import { RouterLink } from '@angular/router';
import { ChampionImagePipe } from '../../pipes/champion-image-pipe';
import { TranslatePipe } from '../../pipes/translate-pipe';

@Component({
  selector: 'app-champion-list',
  imports: [RouterLink, ChampionImagePipe, TranslatePipe],
  templateUrl: './champion-list.html',
  styleUrl: './champion-list.css',
})
export class ChampionList implements OnInit{
  private readonly store = inject(ChampionStore)

  readonly champions = this.store.champions;
  readonly loading = this.store.loadingList;
  readonly error = this.store.error;

  ngOnInit(): void {
    this.store.loadChampions();
  }
}
