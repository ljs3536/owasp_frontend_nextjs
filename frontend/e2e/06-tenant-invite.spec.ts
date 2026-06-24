import { expect, test } from '@playwright/test'
import {
  authHeaders,
  capture,
  goToSettingsTab,
  registerViaUi,
  uniqueSuffix,
} from './phase12-helpers'

test('tenant admin can invite a user, accept the invite, and change the role', async ({
  browser,
  page,
  request,
}) => {
  const adminUser = await registerViaUi(page, 'tenant-admin')
  const suffix = uniqueSuffix('invitee')
  const inviteeEmail = `${suffix}@example.com`
  const inviteeName = `초대사용자-${suffix}`

  await goToSettingsTab(page, 'users')
  await expect(page.getByTestId('tenant-invite-create-button')).toBeVisible()
  await capture(page, '51_tenant_users_tab.png')

  await page.getByTestId('tenant-invite-email-input').fill(inviteeEmail)
  await page.getByTestId('tenant-invite-role-select').selectOption('developer')
  await page.getByTestId('tenant-invite-create-button').click()

  await expect(page.getByTestId('tenant-invitation-secret-card')).toBeVisible()
  await capture(page, '52_tenant_invitation_secret.png')

  const inviteLink = (await page.getByTestId('tenant-invitation-link-value').textContent())?.trim()
  expect(inviteLink).toBeTruthy()

  const inviteContext = await browser.newContext()
  const invitePage = await inviteContext.newPage()
  await invitePage.goto(inviteLink!)
  await invitePage.getByTestId('invite-name-input').fill(inviteeName)
  await invitePage.getByTestId('invite-company-input').fill('SecurityScanner QA')
  await invitePage.getByTestId('invite-password-input').fill('Password123!')
  await invitePage.getByTestId('invite-confirm-password-input').fill('Password123!')
  await invitePage.getByTestId('invite-submit-button').click()
  await invitePage.waitForURL('**/onboarding?from=invite')
  await expect(invitePage.getByTestId('onboarding-page')).toBeVisible()
  await capture(invitePage, '53_invitation_accepted_onboarding.png')
  await inviteContext.close()

  await page.goto('/settings')
  await page.getByTestId('settings-tab-users').click()

  const headers = await authHeaders(page)
  await expect
    .poll(
      async () => {
        const usersResponse = await request.get('/api/v1/auth/users', { headers })
        if (!usersResponse.ok()) return false
        const usersPayload = (await usersResponse.json()) as {
          items: Array<{ id: string; email: string; role: string }>
        }
        return usersPayload.items.some((item) => item.email === inviteeEmail)
      },
      { timeout: 15000 }
    )
    .toBe(true)
  const usersResponse = await request.get('/api/v1/auth/users', { headers })
  expect(usersResponse.ok()).toBeTruthy()
  const usersPayload = (await usersResponse.json()) as {
    items: Array<{ id: string; email: string; role: string }>
  }
  const inviteeFromPayload = usersPayload.items.find((item) => item.email === inviteeEmail)
  expect(inviteeFromPayload).toBeTruthy()
  expect(inviteeFromPayload?.role).toBe('developer')
  const inviteeRecord = inviteeFromPayload as { id: string; email: string; role: string }
  await expect(page.getByTestId(`tenant-user-row-${inviteeRecord.id}`)).toBeVisible()

  await page.getByTestId(`tenant-user-role-select-${inviteeRecord.id}`).selectOption('viewer')
  await page.getByTestId(`tenant-user-role-save-${inviteeRecord.id}`).click()
  await expect(page.getByText('사용자 권한을 변경했습니다.')).toBeVisible()
  await capture(page, '54_tenant_user_role_updated.png')

  const updatedUsersResponse = await request.get('/api/v1/auth/users', { headers })
  expect(updatedUsersResponse.ok()).toBeTruthy()
  const updatedUsersPayload = (await updatedUsersResponse.json()) as {
    items: Array<{ id: string; email: string; role: string }>
  }
  const updatedInvitee = updatedUsersPayload.items.find((item) => item.email === inviteeEmail)
  expect(updatedInvitee?.role).toBe('viewer')

  expect(updatedUsersPayload.items.find((item) => item.email === adminUser.email)).toBeTruthy()
})
