export interface IChampionSummary {
    id: string;
    key: string;
    name: string;
    title: string;
    blurb: string;
    image: {
        full: string;
        sprite: string;
        group: string;
        x: number;
        y: number;
        w: number;
        h: number;
    };
}
