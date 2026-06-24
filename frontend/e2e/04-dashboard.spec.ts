import { expect, test } from '@playwright/test'
import {
  capture,
  createEnrollmentViaRequest,
  createTeamViaRequest,
  exchangeEnrollment,
  openReportPopup,
  registerViaUi,
  uploadAgentScan,
} from './phase12-helpers'

test('Suite 4: Dashboard가 팀 필터와 리포트 링크를 정확히 표시한다', async ({ page, request }) => {
  const suffix = Date.now()

  await registerViaUi(page, 'suite4-user')

  const teamA = await createTeamViaRequest(request, page, {
    name: `Security Team ${suffix}`,
    description: '보안팀',
  })
  const teamB = await createTeamViaRequest(request, page, {
    name: `Compliance Team ${suffix}`,
    description: '컴플라이언스팀',
  })

  const enrollment = await createEnrollmentViaRequest(request, page, {
    name: `dashboard-runner-${suffix}`,
  })
  const exchange = await exchangeEnrollment(request, {
    enrollment_token: enrollment.enrollment_token,
    agent_name: `dashboard-agent-${suffix}`,
    host_fingerprint: `sha256:dashboard-${suffix}`,
    source_kind: 'local_agent',
  })

  const teamScan = await uploadAgentScan(request, exchange.api_key, {
    teamId: teamA.team_id,
    projectSlug: `security-team/test-app-${suffix}`,
    branch: 'main',
    commitSha: 'abc123def456',
    pipelineId: 'pipeline-001',
    agentName: `dashboard-agent-${suffix}`,
    hostFingerprint: `sha256:dashboard-${suffix}`,
    file: 'src/vulnerable.py',
  })
  await uploadAgentScan(request, exchange.api_key, {
    teamId: teamB.team_id,
    projectSlug: `compliance/audit-tool-${suffix}`,
    branch: 'develop',
    commitSha: 'def789ghi012',
    pipelineId: 'pipeline-002',
    agentName: `dashboard-agent-${suffix}`,
    hostFingerprint: `sha256:dashboard-${suffix}`,
    file: 'audit/check.py',
  })

  await page.goto('/dashboard')
  await expect(page.getByTestId('dashboard-page')).toBeVisible()
  await capture(page, '31_dashboard_initial.png')

  await capture(page, '32_team_filter_dropdown.png')
  await page.getByTestId('dashboard-team-filter').selectOption(teamA.team_id)
  await expect(page).toHaveURL(new RegExp(`team_id=${teamA.team_id}`))
  await capture(page, '33_team_filtered.png')

  const firstRow = page.getByTestId(`dashboard-scan-${teamScan.scan_id}`)
  await expect(firstRow).toBeVisible()
  await expect(page.getByTestId(`dashboard-team-badge-${teamScan.scan_id}`)).toContainText(
    teamA.name
  )
  await capture(page, '34_scan_list_with_badges.png')

  const reportPage = await openReportPopup(page, teamScan.scan_id)
  await capture(reportPage, '35_scan_detail.png')
  await reportPage.close()

  await page.getByTestId('dashboard-project-filter').fill(`security-team/test-app-${suffix}`)
  await page.getByTestId('dashboard-branch-filter').fill('main')
  await expect(firstRow).toBeVisible()
  await capture(page, '36_project_branch_filter.png')
})
