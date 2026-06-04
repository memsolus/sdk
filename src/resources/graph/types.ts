import type { EntityType } from '../../types.js';

export interface Entity {
  readonly id: string;
  readonly name: string;
  readonly type: EntityType;
  readonly description?: string;
}

export interface TraversalResult {
  readonly startEntity: Entity;
  readonly paths: readonly {
    readonly entity: Entity;
    readonly relationship: string;
    readonly depth: number;
  }[];
}

export interface GraphQueryResult {
  readonly answer: string;
  readonly entitiesUsed: readonly Entity[];
  readonly confidence: number;
}

export interface GraphSearchInput {
  readonly query: string;
  readonly userId?: string;
  readonly type?: EntityType;
  readonly limit?: number;
}

export interface GraphTraverseInput {
  readonly entityId: string;
  readonly direction?: 'inbound' | 'outbound' | 'both';
  readonly hops?: number;
}

export interface GraphQueryInput {
  readonly question: string;
}
