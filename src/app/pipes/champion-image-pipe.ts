import { inject, Pipe, PipeTransform } from '@angular/core';
import { DataDragonService } from '../services/data-dragon-service';

@Pipe({
  name: 'championImage',
  standalone: true,
  pure: true,
})
export class ChampionImagePipe implements PipeTransform {
  private dd = inject(DataDragonService);
  transform(value: string, type: 'icon' | 'splash' | 'loading', skinNum?: number,): string {
    if (!value) return '';

    switch (type) {
      case 'icon':
        return this.dd.getChampionIconUrl(value);

      case 'splash':
        return this.dd.getChampionSplashUrl(value, skinNum ?? 0);

      case 'loading':
        return this.dd.getChampionLoadingUrl(value, skinNum ?? 0);

      default:
        return '';
    }
  }
}
