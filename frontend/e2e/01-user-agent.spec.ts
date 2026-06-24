import { expect, test } from '@playwright/test'
import {
  capture,
  exchangeEnrollment,
  openRegisterModal,
  submitRegistrationForm,
  uniqueSuffix,
} from './phase12-helpers'

test('Suite 1: 사용자 가입과 Agent 등록/키 교체가 동작한다', async ({ page, request }) => {
  const suffix = uniqueSuffix('suite1')
  const user = {
    email: `${suffix}@example.com`,
    password: 'Password123!',
    name: `사용자 ${suffix}`,
    company: 'SecurityScanner QA',
  }
  const enrollmentName = `runner-${suffix}`
  const agentName = `registered-${suffix}`
  const projectSlug = `team/project-${suffix}`
  const hostFingerprint = `sha256:host-${suffix}`

  await openRegisterModal(page)
  await capture(page, '01_registration_form.png')
  await submitRegistrationForm(page, user)

  await expect(page).toHaveURL(/\/dashboard$/)
  await capture(page, '02_dashboard_initial.png')

  await page.goto('/settings')
  await page.getByTestId('settings-tab-agent-enrollments').click()
  await capture(page, '03_settings_agent_tab.png')

  await page.getByTestId('enrollment-name-input').fill(enrollmentName)
  await page.getByTestId('enrollment-project-slug-input').fill(projectSlug)
  await page.getByTestId('enrollment-create-button').click()
  await expect(page.getByTestId('enrollment-token-card')).toBeVisible()
  await capture(page, '04_enrollment_token_display.png')

  const enrollmentToken = await page.getByTestId('enrollment-token-value').textContent()
  expect(enrollmentToken).toBeTruthy()

  const exchange = await exchangeEnrollment(request, {
    enrollment_token: enrollmentToken!.trim(),
    agent_name: agentName,
    host_fingerprint: hostFingerprint,
    project_slug: projectSlug,
    source_kind: 'gitlab_runner',
  })

  await page.goto('/settings')
  await page.getByTestId('settings-tab-agent-registrations').click()
  const registrationRow = page.getByTestId(`agent-registration-${exchange.agent_id}`)
  await expect(registrationRow).toBeVisible()
  await capture(page, '05_agent_list.png')

  await page.getByTestId(`rotate-key-${exchange.agent_id}`).click()
  await expect(page.getByTestId('rotated-agent-key-card')).toBeVisible()
  await capture(page, '06_rotation_success.png')

  const rotatedKey = await page.getByTestId('rotated-agent-key-value').textContent()
  expect(rotatedKey).toBeTruthy()
  expect(rotatedKey!.trim()).not.toBe(exchange.api_key)

  const oldKeyResponse = await request.post('/api/v1/agent/scans', {
    headers: { 'X-API-Key': exchange.api_key },
    data: {
      schema_version: 'agent-scan-result/v1',
      source_kind: 'gitlab_runner',
      execution_context: {
        project_slug: projectSlug,
        branch: 'main',
        commit_sha: 'abc123',
      },
      agent: {
        agent_version: '1.0.0',
        agent_name: agentName,
        host_fingerprint: hostFingerprint,
        platform: 'windows-amd64',
        mode: 'gitlab_runner',
      },
      scan: {
        profile: 'ci',
        result_policy: 'metadata-only',
        files_scanned: 1,
        scan_time_ms: 1.23,
        summary: {
          total_issues: 0,
          by_severity: {},
        },
        issues: [],
        errors: [],
      },
    },
  })
  expect(oldKeyResponse.status()).toBe(401)

  const newKeyResponse = await request.post('/api/v1/agent/scans', {
    headers: { 'X-API-Key': rotatedKey!.trim() },
    data: {
      schema_version: 'agent-scan-result/v1',
      source_kind: 'gitlab_runner',
      execution_context: {
        project_slug: projectSlug,
        branch: 'main',
        commit_sha: 'abc123',
      },
      agent: {
        agent_version: '1.0.0',
        agent_name: agentName,
        host_fingerprint: hostFingerprint,
        platform: 'windows-amd64',
        mode: 'gitlab_runner',
      },
      scan: {
        profile: 'ci',
        result_policy: 'metadata-only',
        files_scanned: 1,
        scan_time_ms: 1.23,
        summary: {
          total_issues: 0,
          by_severity: {},
        },
        issues: [],
        errors: [],
      },
    },
  })
  expect(newKeyResponse.ok()).toBeTruthy()
})
