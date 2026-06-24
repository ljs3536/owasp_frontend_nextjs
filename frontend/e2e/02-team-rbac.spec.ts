import { expect, test } from '@playwright/test'
import { capture, registerViaUi, uniqueSuffix } from './phase12-helpers'

test('Suite 2: 팀 생성과 멤버 권한 관리가 동작한다', async ({ page }) => {
  const suffix = uniqueSuffix('suite2')
  const initialTeamName = `Security Team ${suffix}`
  const updatedTeamName = `Security & Compliance Team ${suffix}`
  const secondTeamName = `Compliance Team ${suffix}`
  const memberId = `member-${suffix}`

  await registerViaUi(page, 'suite2-user')
  await page.goto('/settings')
  await page.getByTestId('settings-tab-teams').click()

  await capture(page, '11_teams_tab_empty.png')

  await page.getByTestId('team-create-name-input').fill(initialTeamName)
  await page
    .getByTestId('team-create-description-input')
    .fill('보안 스캔 전담팀')
  await capture(page, '12_team_creation_form.png')

  await page.getByTestId('team-create-button').click()
  const createdRow = page.getByTestId(/team-row-/).first()
  await expect(createdRow).toContainText(initialTeamName)
  await capture(page, '13_team_created.png')

  await createdRow.click()
  const teamId = await page.getByTestId('team-id-input').inputValue()
  expect(teamId).toMatch(/^team_[0-9a-f]+$/)
  await capture(page, '14_team_selected.png')

  await page.getByTestId('team-member-user-id-input').fill(memberId)
  await page.getByTestId('team-member-role-select').selectOption('developer')
  await page.getByTestId('team-member-add-button').click()
  await expect(page.getByTestId(`team-member-${memberId}`)).toBeVisible()
  await capture(page, '15_member_added.png')

  await page.getByTestId(`team-member-role-select-${memberId}`).selectOption('viewer')
  await page.getByTestId(`team-member-save-${memberId}`).click()
  await expect(page.getByTestId(`team-member-${memberId}`)).toContainText(memberId)
  await capture(page, '16_member_role_changed.png')

  await page.getByTestId(`team-member-remove-${memberId}`).click()
  await expect(page.getByTestId(`team-member-${memberId}`)).toHaveCount(0)
  await capture(page, '17_member_removed.png')

  await page.getByTestId('team-edit-name-input').fill(updatedTeamName)
  await page
    .getByTestId('team-edit-description-input')
    .fill('보안 및 컴플라이언스 전담팀')
  await page.getByTestId('team-save-button').click()
  await expect(createdRow).toContainText(updatedTeamName)
  await capture(page, '18_team_updated.png')

  await page.getByTestId('team-create-name-input').fill(secondTeamName)
  await page
    .getByTestId('team-create-description-input')
    .fill('컴플라이언스 점검팀')
  await page.getByTestId('team-create-button').click()
  await expect(page.getByTestId(/team-row-/)).toHaveCount(2)
})
