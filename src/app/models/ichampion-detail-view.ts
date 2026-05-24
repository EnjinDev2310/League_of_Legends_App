import { ISkinView } from "./iskin-view";

export interface IChampionDetailView {
    id: string;
    name: string;
    title: string;
    lore: string;
    splashUrl: string;
    iconUrl: string;
    skins: ISkinView[];
}
