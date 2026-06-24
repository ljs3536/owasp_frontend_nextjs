import { defineConfig, devices } from '@playwright/test'
import path from 'path'

const repoRoot = path.resolve(__dirname, '..')
const frontendRoot = __dirname
const externalBaseUrl = process.env.PLAYWRIGHT_EXTERNAL_BASE_URL
const useExternalServer = process.env.PLAYWRIGHT_USE_EXTERNAL_SERVER === 'true'
const backendPort = process.env.PLAYWRIGHT_BACKEND_PORT || '18110'
const frontendPort = process.env.PLAYWRIGHT_FRONTEND_PORT || '15110'
const backendUrl = `http://127.0.0.1:${backendPort}`
const frontendUrl = `http://127.0.0.1:${frontendPort}`
const defaultDbPath = path.join(repoRoot, '.playwright', `securityscanner-playwright-${Date.now()}.db`)
const databaseUrl = process.env.PLAYWRIGHT_DATABASE_URL || `sqlite:///${defaultDbPath.replace(/\\/g, '/')}`

const webServer = useExternalServer
  ? undefined
  : [
      {
        command: `python -m uvicorn unified_analyzers.server.main:app --host 127.0.0.1 --port ${backendPort}`,
        cwd: repoRoot,
        url: `${backendUrl}/health`,
        timeout: 120_000,
        reuseExistingServer: false,
        env: {
          ...process.env,
          DATABASE_URL: databaseUrl,
          SCANNER_ENV: 'development',
          PLAYWRIGHT_E2E: 'true',
          SELF_SIGNUP_BOOTSTRAP_ADMIN: 'false',
          SELF_SIGNUP_DEFAULT_ROLE: 'admin',
          ENABLE_LOCAL_PATH_SCAN: 'false',
          API_AUTH_ENABLED: 'true',
          API_AUTH_MODE: 'both',
        },
      },
      {
        command: `npx next dev -p ${frontendPort} -H 127.0.0.1`,
        cwd: frontendRoot,
        url: frontendUrl,
        timeout: 120_000,
        reuseExistingServer: false,
        env: {
          ...process.env,
          PLAYWRIGHT_BACKEND_URL: backendUrl,
          SECURITYSCANNER_BACKEND_URL: backendUrl,
          NEXT_PUBLIC_API_URL: '',
        },
      },
    ]

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 1,
  outputDir: './test-results',
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: './playwright-report' }],
  ],
  use: {
    baseURL: externalBaseUrl || frontendUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer,
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
