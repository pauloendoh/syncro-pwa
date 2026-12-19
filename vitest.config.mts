import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    environmentOptions: {
      jsdom: { url: 'http://localhost:3000' },
    },
    env: {
      // same origin as jsdom, so jsdom's XHR (used by axios) skips CORS checks
      NEXT_PUBLIC_API_URL: 'http://localhost:3000/api',
    },
  },
})
