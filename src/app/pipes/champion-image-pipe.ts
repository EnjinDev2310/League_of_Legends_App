import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'championImage',
})
export class ChampionImagePipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }
}
