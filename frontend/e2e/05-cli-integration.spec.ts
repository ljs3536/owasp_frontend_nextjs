import { expect, test } from '@playwright/test'
import {
  authHeaders,
  capture,
  createCliFixtureDir,
  createEnrollmentViaRequest,
  createTeamViaRequest,
  exchangeEnrollment,
  getCliHostFingerprint,
  openReportPopup,
  registerViaUi,
  renderTextScreenshot,
  runCliScan,
  writeVulnerableFixture,
} from './phase12-helpers'

const backendUrl = process.env.PLAYWRIGHT_BACKEND_URL || 'http://127.0.0.1:18110'

test('Suite 5: CLI 업로드 결과가 Dashboard에 즉시 반영된다', async ({
  page,
  request,
  browser,
}) => {
  const suffix = Date.now()
  const cliHostFingerprint = getCliHostFingerprint()

  await registerViaUi(page, 'suite5-user')

  const securityTeam = await createTeamViaRequest(request, page, {
    name: `Security & Compliance Team ${suffix}`,
    description: '보안 및 컴플라이언스 전담팀',
  })
  const complianceTeam = await createTeamViaRequest(request, page, {
    name: `Compliance Team ${suffix}`,
    description: '컴플라이언스 점검팀',
  })

  const enrollment = await createEnrollmentViaRequest(request, page, {
    name: `cli-runner-${suffix}`,
  })
  const exchange = await exchangeEnrollment(request, {
    enrollment_token: enrollment.enrollment_token,
    agent_name: `cli-agent-${suffix}`,
    host_fingerprint: cliHostFingerprint,
    source_kind: 'local_agent',
  })

  const fixtureDir = createCliFixtureDir(`suite5-${suffix}`)
  const spoolDir = `${fixtureDir}/spool`
  writeVulnerableFixture(fixtureDir)

  const securityRun = runCliScan([
    fixtureDir,
    '--server-url',
    backendUrl,
    '--api-key',
    exchange.api_key,
    '--team-id',
    securityTeam.team_id,
    '--project-slug',
    `security-team/test-app-${suffix}`,
    '--branch',
    'main',
    '--commit-sha',
    'abc123def456',
    '--pipeline-id',
    'pipeline-001',
    '--source-kind',
    'local_agent',
    '--spool-dir',
    spoolDir,
    '--upload-results',
    '--fail-on-severity',
    'high',
  ])
  expect(securityRun.exitCode).toBe(2)
  await renderTextScreenshot(
    browser,
    '41_cli_upload_output.png',
    'CLI 업로드 출력',
    `${securityRun.stdout}\n${securityRun.stderr}`.trim()
  )
  const securityResult = JSON.parse(securityRun.stdout) as {
    scan_id?: string
    agent_upload: { status: string; scan_id: string }
  }
  expect(securityResult.agent_upload.status).toBe('accepted')
  const securityScanId = securityResult.agent_upload.scan_id
  const jwtHeaders = await authHeaders(page)

  await expect
    .poll(async () => {
      const scansResponse = await request.get(`/api/v1/agent/scans?team_id=${securityTeam.team_id}`, {
        headers: jwtHeaders,
      })
      const statsResponse = await request.get(`/api/v1/agent/scans/stats?team_id=${securityTeam.team_id}`, {
        headers: jwtHeaders,
      })
      if (!scansResponse.ok() || !statsResponse.ok()) {
        return false
      }
      const scansBody = (await scansResponse.json()) as { items: Array<{ scan_id: string }> }
      const statsBody = (await statsResponse.json()) as { total_scans: number }
      return scansBody.items.some((item) => item.scan_id === securityScanId) && statsBody.total_scans >= 1
    }, { timeout: 15000 })
    .toBe(true)

  await page.goto('/dashboard')
  await page.getByTestId('dashboard-team-filter').selectOption(securityTeam.team_id)
  await expect(page).toHaveURL(new RegExp(`team_id=${securityTeam.team_id}`))
  await expect(page.getByTestId(`dashboard-scan-${securityScanId}`)).toBeVisible()
  await capture(page, '42_dashboard_after_upload.png')

  const securityReportPage = await openReportPopup(page, securityScanId)
  await capture(securityReportPage, '43_scan_detail_uploaded.png')
  await securityReportPage.close()

  const complianceRun = runCliScan([
    fixtureDir,
    '--server-url',
    backendUrl,
    '--api-key',
    exchange.api_key,
    '--team-id',
    complianceTeam.team_id,
    '--project-slug',
    `compliance/audit-tool-${suffix}`,
    '--branch',
    'develop',
    '--commit-sha',
    'def789ghi012',
    '--pipeline-id',
    'pipeline-002',
    '--source-kind',
    'local_agent',
    '--spool-dir',
    spoolDir,
    '--upload-results',
  ])
  expect([0, 2]).toContain(complianceRun.exitCode)
  const complianceResult = JSON.parse(complianceRun.stdout) as {
    scan_id?: string
    agent_upload: { status: string; scan_id: string }
  }
  expect(complianceResult.agent_upload.status).toBe('accepted')
  const complianceScanId = complianceResult.agent_upload.scan_id

  await expect
    .poll(async () => {
      const scansResponse = await request.get(`/api/v1/agent/scans?team_id=${complianceTeam.team_id}`, {
        headers: jwtHeaders,
      })
      const statsResponse = await request.get(`/api/v1/agent/scans/stats?team_id=${complianceTeam.team_id}`, {
        headers: jwtHeaders,
      })
      if (!scansResponse.ok() || !statsResponse.ok()) {
        return false
      }
      const scansBody = (await scansResponse.json()) as { items: Array<{ scan_id: string }> }
      const statsBody = (await statsResponse.json()) as { total_scans: number }
      return scansBody.items.some((item) => item.scan_id === complianceScanId) && statsBody.total_scans >= 1
    }, { timeout: 15000 })
    .toBe(true)

  await page.goto('/dashboard')
  await page.getByTestId('dashboard-team-filter').selectOption(complianceTeam.team_id)
  await expect(page).toHaveURL(new RegExp(`team_id=${complianceTeam.team_id}`))
  await expect(page.getByTestId(`dashboard-scan-${complianceScanId}`)).toBeVisible()
  await expect(page.getByTestId(`dashboard-scan-${securityScanId}`)).toHaveCount(0)
  await capture(page, '44_team_filter_compliance.png')

  const teamlessRun = runCliScan([
    fixtureDir,
    '--server-url',
    backendUrl,
    '--api-key',
    exchange.api_key,
    '--project-slug',
    `teamless/test-${suffix}`,
    '--branch',
    'feature-x',
    '--commit-sha',
    'ghi345jkl678',
    '--pipeline-id',
    'pipeline-003',
    '--source-kind',
    'local_agent',
    '--spool-dir',
    spoolDir,
    '--upload-results',
  ])
  expect([0, 2]).toContain(teamlessRun.exitCode)
  const teamlessResult = JSON.parse(teamlessRun.stdout) as {
    scan_id?: string
    agent_upload: { status: string; scan_id: string }
  }
  expect(teamlessResult.agent_upload.status).toBe('accepted')
  const teamlessScanId = teamlessResult.agent_upload.scan_id

  await expect
    .poll(async () => {
      const scansResponse = await request.get('/api/v1/agent/scans', {
        headers: jwtHeaders,
      })
      if (!scansResponse.ok()) {
        return false
      }
      const scansBody = (await scansResponse.json()) as { items: Array<{ scan_id: string }> }
      return scansBody.items.some((item) => item.scan_id === teamlessScanId)
    }, { timeout: 15000 })
    .toBe(true)

  await page.goto('/dashboard')
  await page.getByTestId('dashboard-team-filter').selectOption('')
  await expect(page).toHaveURL(/\/dashboard$/)
  const teamlessRow = page.getByTestId(`dashboard-scan-${teamlessScanId}`)
  await expect(teamlessRow).toBeVisible()
  await expect(page.getByTestId(`dashboard-team-badge-${teamlessScanId}`)).toHaveCount(0)
  await capture(page, '45_teamless_scan.png')

  await page.getByTestId('dashboard-team-filter').selectOption(securityTeam.team_id)
  await expect(page).toHaveURL(new RegExp(`team_id=${securityTeam.team_id}`))
  await expect(page.getByTestId(`dashboard-scan-${teamlessScanId}`)).toHaveCount(0)
  await page.getByTestId('dashboard-reset-filters').click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByTestId(`dashboard-scan-${securityScanId}`)).toBeVisible()
  await expect(page.getByTestId(`dashboard-scan-${complianceScanId}`)).toBeVisible()
  await expect(page.getByTestId(`dashboard-scan-${teamlessScanId}`)).toBeVisible()
  await capture(page, '46_overall_visibility.png')
})
