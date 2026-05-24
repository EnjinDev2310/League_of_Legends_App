import { IChampionSummary } from "./ichampion-summary";

export interface IChampionListResponse {
    type: string;
    format: string;
    version: string;
    data: Record<string, IChampionSummary>;
}
