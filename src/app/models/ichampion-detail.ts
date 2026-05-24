import { IChampionSkin } from "./ichampion-skin";
import { IChampionSummary } from "./ichampion-summary";

export interface IChampionDetail extends IChampionSummary {
    lore: string;
    skins: IChampionSkin[];
}
