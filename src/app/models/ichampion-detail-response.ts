import { IChampionDetail } from "./ichampion-detail";
import { IChampionSkin } from "./ichampion-skin";

export interface IChampionDetailResponse {
    type: string;
    format: string;
    version: string;
    data: Record<string, IChampionDetail>
}

export function isDefaultSkin(skin: IChampionSkin): boolean {
    return skin.num === 0 || skin.name === 'default';
}