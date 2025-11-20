import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['__tests__/**/*.spec.ts'],
    reporters: process.env.CI ? ['dot', 'junit'] : ['default'],
    coverage: {
      reporter: ['text', 'lcov'],
      enabled: false,
    },
  },
});
