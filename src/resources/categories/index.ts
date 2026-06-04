import type { HttpClient } from '../../http.js';
import type { CategoriesListResult } from './types.js';

export class CategoriesResource {
  constructor(private readonly http: HttpClient) {}

  async list(): Promise<CategoriesListResult> {
    return this.http.get<CategoriesListResult>('/v1/memories/categories');
  }
}
