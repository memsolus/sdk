export interface Knowledge {
  readonly id: string;
  readonly content: string;
  readonly category: string;
  readonly userId?: string;
  readonly sourceMemoryIds: readonly string[];
  readonly createdAt: string;
}

export interface MergedKnowledge {
  readonly userId?: string;
  readonly entries: readonly Knowledge[];
  readonly mergedAt: string;
}

export interface ListKnowledgeInput {
  readonly userId?: string;
  readonly category?: string;
  readonly merged?: boolean;
  readonly page?: number;
  readonly limit?: number;
}
