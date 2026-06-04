import type { HttpClient } from '../../http.js';
import type { EntityItem } from './types.js';

export class EntitiesResource {
  constructor(private readonly http: HttpClient) {}

  async list(): Promise<readonly EntityItem[]> {
    return this.http.get<readonly EntityItem[]>('/v1/memories/entities');
  }
}
