import type { HttpClient } from '_http';
import type { AccessProfile } from './types.js';

export class AccessProfileResource {
  constructor(private readonly http: HttpClient) {}

  async get(): Promise<AccessProfile> {
    return this.http.get<AccessProfile>('/v1/me/access-profile');
  }
}
