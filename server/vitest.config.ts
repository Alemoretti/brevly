import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    globalSetup: 'src/test-setup.ts',
    // Test files share one database.
    fileParallelism: false,
    // The tests delete data, so they never use the values from .env.
    env: {
      DATABASE_URL: 'postgresql://brevly:brevly@localhost:5433/brevly_test',
      CLOUDFLARE_ACCOUNT_ID: 'local',
      CLOUDFLARE_ACCESS_KEY_ID: 'local',
      CLOUDFLARE_SECRET_ACCESS_KEY: 'local',
      CLOUDFLARE_BUCKET: 'brevly',
      CLOUDFLARE_PUBLIC_URL: 'http://localhost:9090/brevly',
      CLOUDFLARE_ENDPOINT: 'http://localhost:9090',
    },
  },
})
