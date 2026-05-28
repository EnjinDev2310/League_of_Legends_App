import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { ChampionList } from './pages/champion-list/champion-list';
import { ChampionDetail } from './pages/champion-detail/champion-detail';

export const routes: Routes = [
    { path: '', component: Home, pathMatch: 'full' },
    { path: 'champions', component: ChampionList },
    { path: 'champions/:id', component: ChampionDetail },
    { path: '**', redirectTo: '' }
];
