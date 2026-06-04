import { describe, expect, it, vi } from 'vitest';
import { MemsolusClient } from '../src/client.js';
import { HttpClient } from '_http';

// O HttpClient lança no construtor — mockamos para permitir que o MemsolusClient construa
vi.mock('_http', () => {
  return {
    HttpClient: vi.fn().mockImplementation(() => ({
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    })),
  };
});

describe('MemsolusClient', () => {
  describe('construtor', () => {
    it('constrói com apiKey e workspaceId', () => {
      const client = new MemsolusClient({
        apiKey: 'msk_test_key',
        workspaceId: 'ws-123',
      });
      expect(client).toBeInstanceOf(MemsolusClient);
    });

    it('constrói sem workspaceId — workspaceId é opcional', () => {
      const client = new MemsolusClient({
        apiKey: 'msk_test_key',
      });
      expect(client).toBeInstanceOf(MemsolusClient);
    });

    it('passa workspaceId undefined ao HttpClient quando não fornecido', () => {
      new MemsolusClient({ apiKey: 'msk_key' });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ workspaceId: undefined }),
      );
    });

    it('usa baseUrl default https://api.memsolus.com quando não fornecida', () => {
      new MemsolusClient({ apiKey: 'msk_key', workspaceId: 'ws-123' });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ baseUrl: 'https://api.memsolus.com' }),
      );
    });

    it('usa timeout default 30000 quando não fornecido', () => {
      new MemsolusClient({ apiKey: 'msk_key', workspaceId: 'ws-123' });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ timeout: 30000 }),
      );
    });

    it('usa retry default { maxAttempts: 3, backoffMs: 1000, retryOn: [429, 503] }', () => {
      new MemsolusClient({ apiKey: 'msk_key', workspaceId: 'ws-123' });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({
          retry: { maxAttempts: 3, backoffMs: 1000, retryOn: [429, 503] },
        }),
      );
    });

    it('usa baseUrl customizada quando fornecida', () => {
      new MemsolusClient({
        apiKey: 'msk_key',
        workspaceId: 'ws-123',
        baseUrl: 'https://custom.api.example.com',
      });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ baseUrl: 'https://custom.api.example.com' }),
      );
    });

    it('usa timeout customizado quando fornecido', () => {
      new MemsolusClient({
        apiKey: 'msk_key',
        workspaceId: 'ws-123',
        timeout: 60000,
      });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ timeout: 60000 }),
      );
    });

    it('mescla retry parcial com defaults', () => {
      new MemsolusClient({
        apiKey: 'msk_key',
        workspaceId: 'ws-123',
        retry: { maxAttempts: 5 },
      });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({
          retry: { maxAttempts: 5, backoffMs: 1000, retryOn: [429, 503] },
        }),
      );
    });

    it('passa apiKey para o HttpClient', () => {
      new MemsolusClient({ apiKey: 'msk_my_key', workspaceId: 'ws-abc' });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ apiKey: 'msk_my_key' }),
      );
    });

    it('passa workspaceId para o HttpClient', () => {
      new MemsolusClient({ apiKey: 'msk_key', workspaceId: 'ws-uuid-123' });

      expect(HttpClient).toHaveBeenCalledWith(
        expect.objectContaining({ workspaceId: 'ws-uuid-123' }),
      );
    });
  });

  describe('resources', () => {
    let client: MemsolusClient;

    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const makeClient = () =>
      new MemsolusClient({ apiKey: 'msk_key', workspaceId: 'ws-123' });

    it('expõe resource memories', () => {
      client = makeClient();
      expect(client.memories).toBeDefined();
    });

    it('expõe resource knowledge', () => {
      client = makeClient();
      expect(client.knowledge).toBeDefined();
    });

    it('expõe resource graph', () => {
      client = makeClient();
      expect(client.graph).toBeDefined();
    });

    it('expõe resource dashboard', () => {
      client = makeClient();
      expect(client.dashboard).toBeDefined();
    });

    it('expõe resource profiles', () => {
      client = makeClient();
      expect(client.profiles).toBeDefined();
    });

    it('expõe resource categories', () => {
      client = makeClient();
      expect(client.categories).toBeDefined();
    });

    it('expõe resource entities', () => {
      client = makeClient();
      expect(client.entities).toBeDefined();
    });

    it('expõe resource usage', () => {
      client = makeClient();
      expect(client.usage).toBeDefined();
    });

    it('expõe resource accessProfile', () => {
      client = makeClient();
      expect(client.accessProfile).toBeDefined();
    });
  });
});
