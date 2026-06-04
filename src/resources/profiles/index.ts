import type { HttpClient } from '../../http.js';
import type { MemoryProfile } from './types.js';

export class ProfilesResource {
  constructor(private readonly http: HttpClient) {}

  async get(input: { readonly userId: string }): Promise<MemoryProfile> {
    const workspaceId = this.http.workspaceId;

    if (workspaceId === undefined) {
      throw new Error(
        'workspaceId is required for profiles.get(). Set it in MemsolusClientConfig.',
      );
    }

    return this.http.get<MemoryProfile>(
      `/v1/memories/profile/${workspaceId}/${input.userId}`,
      {},
    );
  }
}
