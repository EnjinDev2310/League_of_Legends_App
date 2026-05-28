export interface ICacheEntry<T> {
    data: T;
    version: string;
    timestamp: number;
}
