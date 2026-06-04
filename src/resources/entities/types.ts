export interface EntityItem {
  readonly userId?: string;
  readonly agentId?: string;
  readonly memoryCount: number;
  readonly lastActivityAt: string;
}
