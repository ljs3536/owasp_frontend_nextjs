import { expect, type APIRequestContext, type Browser, type Page } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import http from 'http'
import { spawnSync } from 'child_process'

export const repoRoot = path.resolve(__dirname, '..', '..')
export const screenshotDir = path.resolve(repoRoot, 'artifacts', 'e2e', 'phase12-screenshots')
const backendUrl = process.env.PLAYWRIGHT_BACKEND_URL || 'http://127.0.0.1:18110'

type UserIdentity = {
  email: string
  password: string
  name: string
  company: string
}

type EnrollmentExchangeResponse = {
  agent_id: string
  api_key: string
  key_id?: string
}

type WebhookReceipt = {
  headers: http.IncomingHttpHeaders
  body: string
}

type CliRunResult = {
  stdout: string
  stderr: string
  exitCode: number
}

let cachedCliHostFingerprint: string | null = null

export function uniqueSuffix(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`
}

export function buildUserIdentity(prefix: string): UserIdentity {
  const suffix = uniqueSuffix(prefix)
  return {
    email: `${suffix}@example.com`,
    password: 'Password123!',
    name: `사용자 ${suffix}`,
    company: 'SecurityScanner QA',
  }
}

export async function capture(page: Page, filename: string) {
  fs.mkdirSync(screenshotDir, { recursive: true })
  await page.screenshot({
    path: path.join(screenshotDir, filename),
    fullPage: true,
  })
}

export async function renderTextScreenshot(
  browser: Browser,
  filename: string,
  title: string,
  content: string
) {
  fs.mkdirSync(screenshotDir, { recursive: true })
  const page = await browser.newPage()
  const escaped = escapeHtml(content)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.setContent(`
    <html lang="ko">
      <body style="margin:0;padding:32px;background:#0f172a;color:#e2e8f0;font-family:Consolas,Monaco,monospace;">
        <h1 style="margin:0 0 16px;font-size:22px;">${escapeHtml(title)}</h1>
        <pre style="white-space:pre-wrap;line-height:1.5;background:#020617;border:1px solid #334155;border-radius:16px;padding:20px;">${escaped}</pre>
      </body>
    </html>
  `)
  await page.screenshot({
    path: path.join(screenshotDir, filename),
    fullPage: true,
  })
  await page.close()
}

export async function openRegisterModal(page: Page) {
  await page.goto('/')
  await page.getByTestId('open-register-modal').click()
  await expect(page.getByTestId('auth-modal')).toBeVisible()
}

export async function submitRegistrationForm(page: Page, user: UserIdentity) {
  await page.getByTestId('register-name-input').fill(user.name)
  await page.getByTestId('register-company-input').fill(user.company)
  await page.getByTestId('register-email-input').fill(user.email)
  await page.getByTestId('register-password-input').fill(user.password)
  await page.getByTestId('register-confirm-password-input').fill(user.password)
  await page.getByTestId('register-submit-button').click()
  await page.waitForURL('**/dashboard')
  await expect(page.getByTestId('dashboard-page')).toBeVisible()
}

export async function resetPlaywrightState() {
  const response = await fetch(`${backendUrl}/api/v1/test/reset-state`, {
    method: 'POST',
  })
  const body = await response.text()
  expect(response.ok, body || 'failed to reset playwright state').toBeTruthy()
}

export async function registerViaUi(
  page: Page,
  prefix: string,
  options?: { resetState?: boolean }
) {
  if (options?.resetState) {
    await resetPlaywrightState()
  }
  const user = buildUserIdentity(prefix)
  await openRegisterModal(page)
  await submitRegistrationForm(page, user)
  return user
}

export async function getAccessToken(page: Page) {
  const token = await page.evaluate(
    () =>
      window.sessionStorage.getItem('access_token') ||
      window.localStorage.getItem('access_token'),
  )
  expect(token).toBeTruthy()
  return token as string
}

export async function authHeaders(page: Page) {
  const token = await getAccessToken(page)
  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function goToSettingsTab(page: Page, tabId: string) {
  await page.goto('/settings')
  await page.getByTestId(`settings-tab-${tabId}`).click()
}

export async function createEnrollmentViaRequest(
  request: APIRequestContext,
  page: Page,
  payload: {
    name: string
    allowed_project_slug?: string | null
    expires_at?: string | null
  }
) {
  const headers = await authHeaders(page)
  const response = await request.post('/api/v1/agent/enrollments', {
    headers,
    data: payload,
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as { enrollment_token: string; enrollment_id: string }
}

export async function exchangeEnrollment(
  request: APIRequestContext,
  payload: {
    enrollment_token: string
    agent_name: string
    host_fingerprint: string
    project_slug?: string
    source_kind?: string
  }
) {
  const response = await request.post('/api/v1/agent/enrollments/exchange', {
    data: {
      source_kind: 'local_agent',
      ...payload,
    },
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as EnrollmentExchangeResponse
}

export async function createTeamViaRequest(
  request: APIRequestContext,
  page: Page,
  payload: { name: string; description?: string | null }
) {
  const headers = await authHeaders(page)
  const response = await request.post('/api/v1/agent/teams', {
    headers,
    data: payload,
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as { team_id: string; name: string }
}

export async function updateAgentPolicyViaRequest(
  request: APIRequestContext,
  page: Page,
  overrides: Record<string, unknown>
) {
  const headers = await authHeaders(page)
  const currentResponse = await request.get('/api/v1/agent/policy', { headers })
  expect(currentResponse.ok()).toBeTruthy()
  const current = (await currentResponse.json()) as Record<string, unknown>
  const response = await request.put('/api/v1/agent/policy', {
    headers,
    data: {
      default_profile: current.default_profile,
      result_policy: current.result_policy,
      hash_paths: current.hash_paths,
      include_snippets: current.include_snippets,
      min_severity: current.min_severity,
      min_confidence: current.min_confidence,
      fail_on_severity: current.fail_on_severity,
      max_findings_per_scan: current.max_findings_per_scan,
      ...overrides,
    },
  })
  expect(response.ok()).toBeTruthy()
}

export async function uploadAgentScan(
  request: APIRequestContext,
  apiKey: string,
  payload: {
    projectSlug: string
    branch?: string
    commitSha?: string
    pipelineId?: string
    teamId?: string
    agentName?: string
    sourceKind?: string
    hostFingerprint?: string
    file?: string
    message?: string
  }
) {
  const response = await request.post('/api/v1/agent/scans', {
    headers: {
      'X-API-Key': apiKey,
    },
    data: {
      schema_version: 'agent-scan-result/v1',
      source_kind: payload.sourceKind || 'local_agent',
      execution_context: {
        project_slug: payload.projectSlug,
        team_id: payload.teamId,
        repository_url: '',
        branch: payload.branch || 'main',
        commit_sha: payload.commitSha || 'abc123',
        ref_kind: 'branch',
        ref_id: payload.branch || 'main',
        pipeline_id: payload.pipelineId || '',
      },
      agent: {
        agent_version: '1.0.0',
        agent_name: payload.agentName || 'playwright-agent',
        host_fingerprint: payload.hostFingerprint || 'sha256:playwright-host',
        platform: 'windows-amd64',
        mode: payload.sourceKind || 'local_agent',
      },
      scan: {
        profile: 'ci',
        result_policy: 'metadata-only',
        files_scanned: 1,
        scan_time_ms: 12.34,
        summary: {
          target: '.',
          total_issues: 1,
          by_severity: { HIGH: 1 },
          by_category: { cmd_injection: 1 },
          files_scanned: 1,
          scan_time_ms: 12.34,
          framework: 'python',
        },
        issues: [
          {
            id: `issue-${Date.now()}`,
            type: 'Command Injection',
            severity: 'HIGH',
            confidence: 0.98,
            file: payload.file || 'src/vulnerable.py',
            line: 1,
            column: 1,
            message: payload.message || 'Potential command injection',
            rule_id: 'cmd_injection/os-system',
            cwe: 'CWE-78',
            owasp: 'A03:2021',
            fingerprint: `sha1:${Date.now()}`,
            analyzer: 'cmd_injection',
            language: 'python',
          },
        ],
        errors: [],
      },
    },
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as { scan_id: string; report_url: string; dashboard_url: string }
}

export function getCliHostFingerprint() {
  if (cachedCliHostFingerprint) {
    return cachedCliHostFingerprint
  }
  const result = spawnSync(
    'python',
    [
      '-c',
      "import hashlib, platform, socket; print('sha256:' + hashlib.sha256(f'{socket.gethostname()}|{platform.platform()}'.encode('utf-8')).hexdigest())",
    ],
    {
      cwd: repoRoot,
      encoding: 'utf-8',
      env: {
        ...process.env,
        PYTHONUTF8: '1',
      },
    }
  )
  if (result.status !== 0 || !result.stdout.trim()) {
    throw new Error(`CLI host fingerprint lookup failed: ${result.stderr || result.stdout}`)
  }
  cachedCliHostFingerprint = result.stdout.trim()
  return cachedCliHostFingerprint
}

export async function listWebhookDeliveries(
  request: APIRequestContext,
  page: Page,
  webhookId?: string
) {
  const headers = await authHeaders(page)
  const query = webhookId ? `?webhook_id=${encodeURIComponent(webhookId)}` : ''
  const response = await request.get(`/api/v1/agent/webhooks/deliveries${query}`, { headers })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as { items: Array<{ delivery_id: string; event_type: string; status: string }> }
}

export async function openReportPopup(page: Page, scanId: string) {
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByTestId(`dashboard-report-link-${scanId}`).click(),
  ])
  await popup.waitForLoadState('networkidle')
  return popup
}

export async function createWebhookReceiver() {
  const receipts: WebhookReceipt[] = []
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)))
    req.on('end', () => {
      receipts.push({
        headers: req.headers,
        body: Buffer.concat(chunks).toString('utf-8'),
      })
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end('{"ok":true}')
    })
  })

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve())
  })

  const address = server.address()
  if (!address || typeof address === 'string') {
    throw new Error('Webhook receiver failed to bind')
  }

  return {
    url: `http://127.0.0.1:${address.port}/webhook`,
    receipts,
    async waitForCount(count: number, timeoutMs = 10000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        if (receipts.length >= count) return receipts
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
      throw new Error(`Timed out waiting for ${count} webhook deliveries`)
    },
    async close() {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      })
    },
  }
}

export function createCliFixtureDir(prefix: string) {
  const dir = path.resolve(repoRoot, 'artifacts', 'e2e', 'phase12', prefix)
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

export function writeVulnerableFixture(dir: string, filename = 'vulnerable.py') {
  const filePath = path.join(dir, filename)
  fs.writeFileSync(filePath, "import os\nos.system('ls ' + user_input)\n", 'utf-8')
  return filePath
}

export function runCliScan(args: string[]): CliRunResult {
  const result = spawnSync(
    'python',
    ['-m', 'unified_analyzers.cli', 'scan', ...args],
    {
      cwd: repoRoot,
      encoding: 'utf-8',
      env: {
        ...process.env,
        PYTHONUTF8: '1',
      },
    }
  )

  return {
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    exitCode: typeof result.status === 'number' ? result.status : 4,
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
