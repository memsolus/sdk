import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfilesResource } from '../../src/resources/profiles/index.js';
import type { HttpClient } from '../../src/http.js';
import type { MemoryProfile } from '../../src/resources/profiles/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
  workspaceId: 'ws-mock-123' as string | undefined,
} as unknown as HttpClient;

const makeProfile = (overrides: Partial<MemoryProfile> = {}): MemoryProfile => ({
  userId: 'user_123',
  summary: 'A developer who works on AI projects.',
  topics: ['AI', 'TypeScript', 'NestJS'],
  entityCount: 15,
  ...overrides,
});

describe('ProfilesResource', () => {
  let profiles: ProfilesResource;

  beforeEach(() => {
    vi.clearAllMocks();
    profiles = new ProfilesResource(mockHttp);
  });

  describe('get', () => {
    it('faz GET em /v1/memories/profile/:workspaceId/:userId', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeProfile({ userId: 'user_abc' }));

      await profiles.get({ userId: 'user_abc' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        expect.stringContaining('/v1/memories/profile/'),
        expect.anything(),
      );
    });

    it('inclui workspaceId no path da request', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeProfile({ userId: 'user_xyz' }));

      await profiles.get({ userId: 'user_xyz' });

      const calledPath = vi.mocked(mockHttp.get).mock.calls[0]?.[0] as string;
      expect(calledPath).toContain('ws-mock-123');
    });

    it('inclui userId no path da request', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeProfile({ userId: 'user_xyz' }));

      await profiles.get({ userId: 'user_xyz' });

      const calledPath = vi.mocked(mockHttp.get).mock.calls[0]?.[0] as string;
      expect(calledPath).toContain('user_xyz');
    });

    it('retorna MemoryProfile', async () => {
      const expected = makeProfile({
        userId: 'user_abc',
        summary: 'Expert in machine learning.',
        topics: ['ML', 'Python'],
        entityCount: 42,
      });
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await profiles.get({ userId: 'user_abc' });

      expect(result).toEqual(expected);
    });

    it('retorna topics como array de strings', async () => {
      const expected = makeProfile({ topics: ['topic1', 'topic2', 'topic3'] });
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await profiles.get({ userId: 'user_123' });

      expect(Array.isArray(result.topics)).toBe(true);
      expect(result.topics).toHaveLength(3);
    });
  });

  describe('get sem workspaceId', () => {
    it('lança erro claro quando workspaceId não está definido', async () => {
      const httpWithoutWorkspace = {
        ...mockHttp,
        workspaceId: undefined,
      } as unknown as HttpClient;

      const profilesWithoutWorkspace = new ProfilesResource(httpWithoutWorkspace);

      await expect(profilesWithoutWorkspace.get({ userId: 'user_123' })).rejects.toThrow(
        'workspaceId is required for profiles.get(). Set it in MemsolusClientConfig.',
      );
    });

    it('não chama http.get quando workspaceId não está definido', async () => {
      const httpWithoutWorkspace = {
        ...mockHttp,
        get: vi.fn(),
        workspaceId: undefined,
      } as unknown as HttpClient;

      const profilesWithoutWorkspace = new ProfilesResource(httpWithoutWorkspace);

      await profilesWithoutWorkspace.get({ userId: 'user_123' }).catch(() => undefined);

      expect(httpWithoutWorkspace.get).not.toHaveBeenCalled();
    });
  });
});
