import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    globalSetup: 'src/test-setup.ts',
    // The tests truncate tables, so they never use the DATABASE_URL from .env.
    env: { DATABASE_URL: 'postgresql://brevly:brevly@localhost:5433/brevly_test' },
  },
})
