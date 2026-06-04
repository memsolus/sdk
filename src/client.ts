import { HttpClient } from './http.js';
import { CategoriesResource } from './resources/categories/index.js';
import { DashboardResource } from './resources/dashboard/index.js';
import { EntitiesResource } from './resources/entities/index.js';
import { GraphResource } from './resources/graph/index.js';
import { KnowledgeResource } from './resources/knowledge/index.js';
import { MemoriesResource } from './resources/memories/index.js';
import { ProfilesResource } from './resources/profiles/index.js';
import { UsageResource } from './resources/usage/index.js';
import type { MemsolusClientConfig, RetryConfig } from './types.js';

const DEFAULT_BASE_URL = 'https://api.memsolus.com';
const DEFAULT_TIMEOUT = 30000;
const DEFAULT_RETRY: RetryConfig = {
  maxAttempts: 3,
  backoffMs: 1000,
  retryOn: [429, 503],
};

export class MemsolusClient {
  readonly memories: MemoriesResource;
  readonly knowledge: KnowledgeResource;
  readonly graph: GraphResource;
  readonly dashboard: DashboardResource;
  readonly profiles: ProfilesResource;
  readonly categories: CategoriesResource;
  readonly entities: EntitiesResource;
  readonly usage: UsageResource;

  constructor(config: MemsolusClientConfig) {
    const retry: RetryConfig = {
      maxAttempts: config.retry?.maxAttempts ?? DEFAULT_RETRY.maxAttempts,
      backoffMs: config.retry?.backoffMs ?? DEFAULT_RETRY.backoffMs,
      retryOn: config.retry?.retryOn ?? DEFAULT_RETRY.retryOn,
    };

    const http = new HttpClient({
      baseUrl: config.baseUrl ?? DEFAULT_BASE_URL,
      apiKey: config.apiKey,
      workspaceId: config.workspaceId,
      timeout: config.timeout ?? DEFAULT_TIMEOUT,
      retry,
    });

    this.memories = new MemoriesResource(http);
    this.knowledge = new KnowledgeResource(http);
    this.graph = new GraphResource(http);
    this.dashboard = new DashboardResource(http);
    this.profiles = new ProfilesResource(http);
    this.categories = new CategoriesResource(http);
    this.entities = new EntitiesResource(http);
    this.usage = new UsageResource(http);
  }
}
