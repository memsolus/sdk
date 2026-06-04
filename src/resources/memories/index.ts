import type { HttpClient } from '../../http.js';
import type { PaginatedResult } from '../../types.js';
import { SearchMode } from '../../types.js';
import type {
  CreateMemoryInput,
  FeedbackInput,
  ListMemoriesInput,
  Memory,
  MemoryEvent,
  SearchMemoriesInput,
  SearchResult,
  UpdateMemoryInput,
} from './types.js';

export class MemoriesResource {
  constructor(private readonly http: HttpClient) {}

  async create(input: CreateMemoryInput): Promise<Memory> {
    return this.http.post<Memory>('/v1/memories', input);
  }

  async search(input: SearchMemoriesInput): Promise<SearchResult> {
    const payload = {
      ...input,
      mode: input.mode ?? SearchMode.HYBRID,
    };
    return this.http.post<SearchResult>('/v1/memories/search', payload);
  }

  async list(input?: ListMemoriesInput): Promise<PaginatedResult<Memory>> {
    return this.http.get<PaginatedResult<Memory>>(
      '/v1/memories',
      input as Record<string, unknown> | undefined,
    );
  }

  async get(input: { readonly id: string }): Promise<Memory> {
    return this.http.get<Memory>(`/v1/memories/${input.id}`);
  }

  async update(input: UpdateMemoryInput): Promise<Memory> {
    const { id, ...rest } = input;
    return this.http.patch<Memory>(`/v1/memories/${id}`, rest);
  }

  async delete(input: { readonly id: string }): Promise<void> {
    return this.http.delete(`/v1/memories/${input.id}`);
  }

  async promote(input: { readonly id: string }): Promise<void> {
    return this.http.post<void>(`/v1/memories/${input.id}/promote`);
  }

  async feedback(input: FeedbackInput): Promise<void> {
    const { id, ...rest } = input;
    return this.http.post<void>(`/v1/memories/${id}/feedback`, rest);
  }

  async history(
    input: { readonly id: string; readonly page?: number; readonly limit?: number },
  ): Promise<PaginatedResult<MemoryEvent>> {
    const { id, ...rest } = input;
    return this.http.get<PaginatedResult<MemoryEvent>>(
      `/v1/memories/${id}/history`,
      rest as Record<string, unknown>,
    );
  }
}
