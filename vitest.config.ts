import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      _resources: resolve(__dirname, 'src/resources'),
      _errors: resolve(__dirname, 'src/errors'),
      _http: resolve(__dirname, 'src/http'),
      _types: resolve(__dirname, 'src/types'),
    },
  },
  test: {
    globals: false,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/index.ts'],
    },
  },
});
