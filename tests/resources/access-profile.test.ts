import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessProfileResource } from '_resources/access-profile/index';
import type { HttpClient } from '_http';
import type { AccessProfile } from '_resources/access-profile/types';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeRawAccessProfile = (): AccessProfile => ({
  plan: {
    id: 'plan-uuid',
    tier: 'PRO',
    name: 'Pro',
    limits: {
      maxMemories: 50000,
      maxRequestsMonth: 36000,
      maxOutputTokens: 500000,
      maxFileSizeMb: 50,
      maxIngestsPerDay: 100,
      maxWorkspaceMembers: 10,
    },
    entitlements: {
      hasKnowledgeGraph: true,
      hasWebhooks: true,
      hasMemoryPools: false,
      hasTemplates: false,
      hasAdvancedAudit: true,
      hasIngest: false,
      hasMcpAccess: true,
    },
  },
  access: {
    isOwner: true,
    permissions: ['MemoryRead', 'MemoryWrite', 'KnowledgeRead'],
  },
});

describe('AccessProfileResource', () => {
  let accessProfileResource: AccessProfileResource;

  beforeEach(() => {
    vi.clearAllMocks();
    accessProfileResource = new AccessProfileResource(mockHttp);
  });

  describe('get', () => {
    it('faz GET em /v1/me/access-profile', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawAccessProfile());

      await accessProfileResource.get();

      expect(mockHttp.get).toHaveBeenCalledWith('/v1/me/access-profile');
    });

    it('retorna AccessProfile com plan.entitlements completo', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawAccessProfile());

      const result = await accessProfileResource.get();

      expect(result.plan.entitlements).toEqual({
        hasKnowledgeGraph: true,
        hasWebhooks: true,
        hasMemoryPools: false,
        hasTemplates: false,
        hasAdvancedAudit: true,
        hasIngest: false,
        hasMcpAccess: true,
      });
    });

    it('retorna AccessProfile com plan.limits completo', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawAccessProfile());

      const result = await accessProfileResource.get();

      expect(result.plan.limits).toEqual({
        maxMemories: 50000,
        maxRequestsMonth: 36000,
        maxOutputTokens: 500000,
        maxFileSizeMb: 50,
        maxIngestsPerDay: 100,
        maxWorkspaceMembers: 10,
      });
    });

    it('retorna access com permissions como array', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawAccessProfile());

      const result = await accessProfileResource.get();

      expect(Array.isArray(result.access.permissions)).toBe(true);
      expect(result.access.permissions).toContain('MemoryRead');
      expect(result.access.permissions).toContain('MemoryWrite');
    });

    it('retorna maxOutputTokens como null quando ausente', async () => {
      const rawWithNullTokens: AccessProfile = {
        ...makeRawAccessProfile(),
        plan: {
          ...makeRawAccessProfile().plan,
          limits: {
            ...makeRawAccessProfile().plan.limits,
            maxOutputTokens: null,
          },
        },
      };

      vi.mocked(mockHttp.get).mockResolvedValueOnce(rawWithNullTokens);

      const result = await accessProfileResource.get();

      expect(result.plan.limits.maxOutputTokens).toBeNull();
    });

    it('retorna objeto compatível com interface AccessProfile', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawAccessProfile());

      const result = await accessProfileResource.get();

      const profile: AccessProfile = result;
      expect(profile.plan.id).toBe('plan-uuid');
      expect(profile.plan.tier).toBe('PRO');
      expect(profile.access.isOwner).toBe(true);
    });
  });
});
