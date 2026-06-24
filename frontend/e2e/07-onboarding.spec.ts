import { expect, test } from '@playwright/test'
import { authHeaders, createTeamViaRequest, registerViaUi } from './phase12-helpers'

const backendUrl = process.env.PLAYWRIGHT_BACKEND_URL || 'http://127.0.0.1:18110'

test('onboarding checklist links settings, first scan, and dashboard flow', async ({
  page,
  request,
}) => {
  await registerViaUi(page, 'onboarding-user')

  await page.goto('/onboarding')
  await expect(page.getByTestId('onboarding-page')).toBeVisible()
  const initialAction = (await page.getByTestId('onboarding-next-action').textContent())?.trim()
  expect(initialAction).toBeTruthy()

  if (initialAction?.includes('API 키 발급')) {
    await page.getByTestId('onboarding-next-action').click()
    await expect(page).toHaveURL(/\/settings\?tab=api-keys/)

    const headers = await authHeaders(page)
    const apiKeyResponse = await request.post(`${backendUrl}/api/v1/agent/keys`, {
      headers,
      data: {
        name: 'onboarding-admin-key',
        role: 'api',
      },
    })
    expect(apiKeyResponse.ok()).toBeTruthy()

    await createTeamViaRequest(request, page, {
      name: 'Onboarding Admin Team',
      description: 'Admin onboarding flow',
    })
  } else {
    await expect(page.getByTestId('onboarding-next-action')).toContainText('스캔 시작')
    await page.getByTestId('onboarding-next-action').click()
    await expect(page).toHaveURL(/\/scan/)
  }

  await page.evaluate(() => {
    window.localStorage.setItem(
      'scanHistory',
      JSON.stringify([
        {
          scan_id: 'onboarding-seeded-scan',
          timestamp: new Date().toISOString(),
          target: 'Code snippet',
          issues_count: 1,
          files_scanned: 1,
        },
      ])
    )
  })

  await page.goto('/onboarding')
  await expect(page.getByTestId('onboarding-page')).toBeVisible()
  await expect(page.getByTestId('onboarding-next-action')).toContainText('대시보드 열기')

  await page.getByTestId('onboarding-next-action').click()
  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByTestId('dashboard-page')).toBeVisible()
})
