export interface MemoryProfile {
  readonly userId: string;
  readonly summary: string;
  readonly topics: readonly string[];
  readonly entityCount: number;
}
