import { expect, test } from '@playwright/test'
import {
  authHeaders,
  capture,
  createWebhookReceiver,
  listWebhookDeliveries,
  registerViaUi,
  updateAgentPolicyViaRequest,
} from './phase12-helpers'

test('Suite 3: Webhook 생성, delivery 확인, 폐기가 동작한다', async ({ page, request }) => {
  const receiver = await createWebhookReceiver()
  const suffix = Date.now()

  try {
    await registerViaUi(page, 'suite3-user')
    await page.goto('/settings')
    await page.getByTestId('settings-tab-webhooks').click()

    await capture(page, '21_webhooks_tab_empty.png')

    await page.getByTestId('webhook-create-name-input').fill(`Slack 알림 ${suffix}`)
    await page.getByTestId('webhook-create-target-url-input').fill(receiver.url)
    await page.getByTestId('webhook-event-agent.policy.updated').check()
    await page.getByTestId('webhook-event-agent.registration.created').check()
    await page.getByTestId('webhook-event-agent.api_key.rotated').check()
    await capture(page, '22_webhook_creation_form.png')

    await page.getByTestId('webhook-create-button').click()
    await expect(page.getByTestId('webhook-secret-card')).toBeVisible()
    const secret = await page.getByTestId('webhook-secret-value').textContent()
    expect(secret).toMatch(/^whsec_[0-9a-f]+$/)
    await capture(page, '23_webhook_secret_display.png')

    await page.getByTestId('webhook-secret-dismiss').click()
    const row = page.getByTestId(/webhook-row-/).first()
    await expect(row).toContainText(`Slack 알림 ${suffix}`)
    await capture(page, '24_webhook_list.png')

    const webhookTestId = await row.getAttribute('data-testid')
    const webhookId = webhookTestId!.replace('webhook-row-', '')

    await updateAgentPolicyViaRequest(request, page, { min_severity: 'high' })
    const receipts = await receiver.waitForCount(1)
    expect(receipts[0].headers['x-securityscanner-signature']).toBeTruthy()
    expect(receipts[0].headers['x-securityscanner-timestamp']).toBeTruthy()
    expect(receipts[0].headers['x-securityscanner-event']).toBe('agent.policy.updated')

    await page.reload()
    await page.getByTestId('settings-tab-webhooks').click()
    await capture(page, '25_delivery_logs.png')

    const beforeDeliveries = await listWebhookDeliveries(request, page, webhookId)
    expect(beforeDeliveries.items.some((item) => item.event_type === 'agent.policy.updated')).toBeTruthy()

    await page.getByTestId(`webhook-revoke-${webhookId}`).click()
    await capture(page, '26_webhook_revoked.png')

    await updateAgentPolicyViaRequest(request, page, { min_severity: 'medium' })
    await page.waitForTimeout(1200)

    const afterDeliveries = await listWebhookDeliveries(request, page, webhookId)
    expect(afterDeliveries.items.length).toBe(beforeDeliveries.items.length)

    const headers = await authHeaders(page)
    const webhookListResponse = await request.get('/api/v1/agent/webhooks', { headers })
    expect(webhookListResponse.ok()).toBeTruthy()
    const webhookList = (await webhookListResponse.json()) as { items: Array<{ webhook_id: string; revoked: boolean }> }
    expect(webhookList.items.some((item) => item.webhook_id === webhookId)).toBeFalsy()
  } finally {
    await receiver.close()
  }
})
