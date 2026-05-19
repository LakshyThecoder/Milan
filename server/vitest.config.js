import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage',
      exclude: [
        'node_modules/',
        'tests/',
        'prisma/',
        '**/*.config.js',
      ],
    },
    // Global setup for database
    globalSetup: './tests/setup.js',
    // Teardown after all tests
    teardownTimeout: 10000,
    // Test timeout (AI calls can be slow)
    testTimeout: 30000,
  },
});
