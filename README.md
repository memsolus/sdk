# @memsolus/sdk

Official TypeScript SDK for the Memsolus API — persistent memory for AI agents.

[![npm version](https://img.shields.io/npm/v/@memsolus/sdk)](https://www.npmjs.com/package/@memsolus/sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

[Documentation](https://docs.memsolus.com/integrations/sdk) · [npm](https://www.npmjs.com/package/@memsolus/sdk) · [GitHub](https://github.com/memsolus/sdk-typescript)

---

## Install

```bash
npm install @memsolus/sdk
# or
bun add @memsolus/sdk
```

## Quick Start

```typescript
import { MemsolusClient } from '@memsolus/sdk';

const client = new MemsolusClient({
  apiKey: 'msk_...',
  workspaceId: '...',
});

// Store a memory
const memory = await client.memories.create({
  content: 'User prefers TypeScript over JavaScript',
  priority: 'HIGH',
});

// Search memories
const results = await client.memories.search({
  query: 'programming language preferences',
});

// Get knowledge profile
const knowledge = await client.knowledge.list({ merged: true });
```

## Getting an API Key

Sign up at [app.memsolus.com](https://app.memsolus.com), go to **Settings > API Keys**, and create a key with the permissions you need. All keys use the `msk_` prefix.

---

## Configuration

```typescript
const client = new MemsolusClient({
  apiKey: 'msk_...',         // Required. Your API key (prefix: msk_)
  workspaceId: '...',        // Optional. Defaults to the key's own workspace
  baseUrl: '...',            // Optional. Default: https://api.memsolus.com
  timeout: 30000,            // Optional. Request timeout in ms. Default: 30000
  retry: {
    maxAttempts: 3,          // Default: 3
    backoffMs: 1000,         // Delay before first retry, in ms. Default: 1000
    retryOn: [429, 503],     // HTTP status codes that trigger a retry. Default: [429, 503]
  },
});
```

---

## API Reference

### Memories

Store, retrieve, and manage individual memory entries.

#### `memories.create(input)`

Store a new memory.

```typescript
const memory = await client.memories.create({
  content: 'The project deadline is March 31',
  userId: 'user_abc',
  priority: 'HIGH',
  categories: ['project', 'deadline'],
  metadata: { source: 'chat' },
});
```

| Field | Type | Description |
|-------|------|-------------|
| `content` | `string` | Required. The memory text |
| `userId` | `string` | Optional. User identifier |
| `agentId` | `string` | Optional. Agent identifier |
| `sessionId` | `string` | Optional. Session identifier |
| `priority` | `'LOW' \| 'MEDIUM' \| 'HIGH'` | Optional. Default: `MEDIUM` |
| `categories` | `string[]` | Optional. Custom tags |
| `metadata` | `Record<string, unknown>` | Optional. Arbitrary key-value data |

#### `memories.search(input)`

Semantic, hybrid, or keyword search over stored memories.

```typescript
const results = await client.memories.search({
  query: 'project deadlines',
  userId: 'user_abc',
  limit: 10,
  mode: 'hybrid',
});
```

| Field | Type | Description |
|-------|------|-------------|
| `query` | `string` | Required. Natural language query |
| `userId` | `string` | Optional. Scope to a specific user |
| `limit` | `number` | Optional. Max results to return |
| `mode` | `'hybrid' \| 'semantic' \| 'keyword'` | Optional. Default: `hybrid` |

#### `memories.list(input?)`

Paginated listing of memories.

```typescript
const page = await client.memories.list({
  userId: 'user_abc',
  layer: 'RAW',
  page: 1,
  limit: 20,
});
```

#### `memories.get({ id })`

Get a memory by ID.

```typescript
const memory = await client.memories.get({ id: 'mem_...' });
```

#### `memories.update(input)`

Update the content or priority of a memory.

```typescript
const updated = await client.memories.update({
  id: 'mem_...',
  content: 'Updated content',
  priority: 'LOW',
});
```

#### `memories.delete({ id })`

Delete a memory permanently.

```typescript
await client.memories.delete({ id: 'mem_...' });
```

#### `memories.promote({ id })`

Promote a `TASK` layer memory to `RAW`, removing its TTL.

```typescript
await client.memories.promote({ id: 'mem_...' });
```

#### `memories.feedback(input)`

Submit quality feedback on a memory.

```typescript
await client.memories.feedback({
  id: 'mem_...',
  signal: 'POSITIVE',
  comment: 'Very relevant result',
});
```

#### `memories.history({ id })`

Get the event timeline for a memory.

```typescript
const events = await client.memories.history({
  id: 'mem_...',
  page: 1,
  limit: 50,
});
```

---

### Knowledge

Access synthesized knowledge entries derived from memories.

#### `knowledge.list(input?)`

List knowledge entries. Pass `merged: true` to receive a consolidated profile view.

```typescript
// Paginated list
const entries = await client.knowledge.list({ userId: 'user_abc', page: 1 });

// Merged profile
const profile = await client.knowledge.list({ merged: true });
```

#### `knowledge.get({ id })`

Get a single knowledge entry by ID.

```typescript
const entry = await client.knowledge.get({ id: 'kn_...' });
```

---

### Graph

Query and traverse the knowledge graph built from extracted entities.

#### `graph.search(input)`

Search for entities by name or description.

```typescript
const entities = await client.graph.search({
  query: 'React',
  type: 'THING',
  limit: 10,
});
```

#### `graph.traverse(input)`

Navigate relationships from a starting entity.

```typescript
const paths = await client.graph.traverse({
  entityId: 'ent_...',
  direction: 'outbound',
  hops: 2,
});
```

#### `graph.query(input)`

Ask a natural language question answered using the knowledge graph.

```typescript
const result = await client.graph.query({
  question: 'What technologies does the user know?',
});

console.log(result.answer);        // Natural language answer
console.log(result.entitiesUsed);  // Entities referenced
console.log(result.confidence);    // 0–1 confidence score
```

---

### Dashboard

#### `dashboard.summary(input?)`

Workspace KPIs for the last N days (default: 30).

```typescript
const summary = await client.dashboard.summary({ days: 7 });

console.log(summary.totalMemories);
console.log(summary.totalSearches);
console.log(summary.totalTokens);
```

---

### Profiles

#### `profiles.get({ userId })`

Get the memory profile for a specific user.

```typescript
const profile = await client.profiles.get({ userId: 'user_abc' });

console.log(profile.summary);    // Text summary of the user's knowledge
console.log(profile.topics);     // Main topic areas
console.log(profile.entityCount);
```

---

### Usage

#### `usage.get()`

Current plan usage and billing cycle limits.

```typescript
const usage = await client.usage.get();

console.log(usage.memories.used);   // Memories stored
console.log(usage.memories.limit);  // Plan limit
console.log(usage.cycle.end);       // Billing cycle end date
```

---

### Access Profile

#### `accessProfile.get()`

Plan entitlements and workspace permissions for the authenticated key.

```typescript
const profile = await client.accessProfile.get();

console.log(profile.plan.tier);                   // e.g. 'pro'
console.log(profile.plan.entitlements.hasWebhooks);
console.log(profile.access.permissions);
```

---

### Categories

#### `categories.list()`

Distinct memory categories used in the workspace.

```typescript
const { categories } = await client.categories.list();
// ['project', 'deadline', 'preference', ...]
```

---

### Entities

#### `entities.list()`

Users and agents with memory counts and last activity.

```typescript
const entities = await client.entities.list();
// [{ userId: 'user_abc', memoryCount: 42, lastActivityAt: '...' }, ...]
```

---

## Error Handling

All errors extend `MemsolusError` and carry consistent context fields.

```typescript
import {
  MemsolusError,
  NotFoundError,
  ValidationError,
  RateLimitError,
  QuotaExceededError,
  UnauthorizedError,
  ForbiddenError,
  BadRequestError,
  ConflictError,
  GoneError,
  ServiceUnavailableError,
  TimeoutError,
  NetworkError,
} from '@memsolus/sdk';

try {
  await client.memories.get({ id: 'mem_does_not_exist' });
} catch (error) {
  if (error instanceof NotFoundError) {
    console.log('Memory not found');
  }

  if (error instanceof RateLimitError) {
    console.log(`Retry after ${error.retryAfter}s`);
  }

  if (error instanceof QuotaExceededError) {
    console.log(`Quota: ${error.used}/${error.limit} (${error.resource})`);
  }

  if (error instanceof ValidationError) {
    console.log('Field errors:', error.fieldErrors);
  }

  if (error instanceof MemsolusError) {
    console.log(error.statusCode);    // HTTP status code
    console.log(error.code);         // API error code string
    console.log(error.requestMethod); // e.g. 'GET'
    console.log(error.requestPath);  // e.g. '/v1/memories/mem_...'
    console.log(error.responseBody); // Raw API response body
  }
}
```

### Error Hierarchy

| Class | Status | Notes |
|-------|--------|-------|
| `MemsolusError` | — | Base class. All errors extend this |
| `BadRequestError` | 400 | Malformed input or parameter |
| `UnauthorizedError` | 401 | Invalid or missing API key |
| `ForbiddenError` | 403 | Key lacks permission for this operation |
| `NotFoundError` | 404 | Resource does not exist |
| `ConflictError` | 409 | Duplicate resource or conflicting state |
| `GoneError` | 410 | Resource expired or permanently removed |
| `ValidationError` | 422 | Input failed validation. Check `fieldErrors` |
| `RateLimitError` | 429 | Too many requests. Check `retryAfter` |
| `QuotaExceededError` | 429 | Plan quota reached. Check `limit`, `used`, `resource` |
| `ServiceUnavailableError` | 503 | Upstream service temporarily unavailable |
| `TimeoutError` | — | Request exceeded configured `timeout` |
| `NetworkError` | — | Connection failure (DNS, network, etc.) |

---

## Links

- [Documentation](https://docs.memsolus.com/integrations/sdk)
- [MCP Server](https://github.com/memsolus/mcp)
- [Claude Code Plugin](https://github.com/memsolus/claude-plugin)
- [Website](https://memsolus.com)

---

## License

MIT
