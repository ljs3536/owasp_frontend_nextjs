'use client'

import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '@/lib/api'

type MessageState = { type: 'success' | 'error'; text: string } | null

const WEBHOOK_EVENTS = [
  'agent.policy.updated',
  'agent.scan.accepted',
  'agent.registration.created',
  'agent.api_key.rotated',
] as const

const DEFAULT_FORM = {
  name: '',
  targetUrl: '',
  events: ['agent.scan.accepted'] as string[],
}

export default function AgentWebhooksSection() {
  const [webhooks, setWebhooks] = useState<api.AgentWebhookRecord[]>([])
  const [deliveries, setDeliveries] = useState<api.AgentWebhookDeliveryRecord[]>([])
  const [selectedWebhookId, setSelectedWebhookId] = useState('')
  const [form, setForm] = useState(DEFAULT_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<MessageState>(null)
  const [generatedSecret, setGeneratedSecret] = useState<string | null>(null)

  const filteredDeliveries = useMemo(
    () =>
      selectedWebhookId
        ? deliveries.filter((item) => item.webhook_id === selectedWebhookId)
        : deliveries,
    [deliveries, selectedWebhookId]
  )

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [webhookResponse, deliveryResponse] = await Promise.all([
        api.listAgentWebhooks(),
        api.listAgentWebhookDeliveries({ limit: 50 }),
      ])
      setWebhooks(webhookResponse.items)
      setDeliveries(deliveryResponse.items)
      if (
        selectedWebhookId &&
        webhookResponse.items.some((item) => item.webhook_id === selectedWebhookId)
      ) {
        setSelectedWebhookId(selectedWebhookId)
      } else {
        setSelectedWebhookId(webhookResponse.items[0]?.webhook_id || '')
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : '웹훅 정보를 불러오지 못했습니다.',
      })
    } finally {
      setLoading(false)
    }
  }, [selectedWebhookId])

  useEffect(() => {
    void loadData()
  }, [loadData])

  return (
    <div className="space-y-5">
      <SectionHeader
        title="웹훅 알림"
        description="스캔 수락, 정책 변경, 등록, 키 교체 이벤트를 외부 운영 시스템으로 전달합니다."
      />
      <MessageBox message={message} />

      {generatedSecret && (
        <SecretCard
          title="새 웹훅 서명 시크릿"
          value={generatedSecret}
          helper="이 값은 다시 표시되지 않습니다. 수신 측에서 HMAC-SHA256 검증용으로 안전하게 보관해 주세요."
          testId="webhook-secret-card"
          valueTestId="webhook-secret-value"
          copyTestId="webhook-secret-copy"
          dismissTestId="webhook-secret-dismiss"
          onCopy={async () => {
            await navigator.clipboard.writeText(generatedSecret)
            setMessage({
              type: 'success',
              text: '웹훅 시크릿을 클립보드에 복사했습니다.',
            })
          }}
          onDismiss={() => setGeneratedSecret(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-sm font-semibold text-slate-900">새 웹훅 추가</h3>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">이름</span>
            <input
              data-testid="webhook-create-name-input"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="예: ops-alerts"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              대상 URL
            </span>
            <input
              data-testid="webhook-create-target-url-input"
              value={form.targetUrl}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, targetUrl: event.target.value }))
              }
              placeholder="https://hooks.example.com/securityscanner"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">이벤트</p>
            <div className="space-y-2">
              {WEBHOOK_EVENTS.map((eventName) => (
                <label
                  key={eventName}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <input
                    data-testid={`webhook-event-${eventName}`}
                    type="checkbox"
                    checked={form.events.includes(eventName)}
                    onChange={(event) => {
                      setForm((prev) => ({
                        ...prev,
                        events: event.target.checked
                          ? [...prev.events, eventName]
                          : prev.events.filter((item) => item !== eventName),
                      }))
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                  />
                  <span className="text-sm text-slate-800">{eventName}</span>
                </label>
              ))}
            </div>
          </div>
          <PrimaryButton
            type="button"
            testId="webhook-create-button"
            disabled={saving}
            onClick={async () => {
              if (!form.name.trim() || !form.targetUrl.trim()) {
                setMessage({
                  type: 'error',
                  text: '웹훅 이름과 대상 URL을 모두 입력해 주세요.',
                })
                return
              }
              if (form.events.length === 0) {
                setMessage({
                  type: 'error',
                  text: '최소 한 개 이상의 이벤트를 선택해 주세요.',
                })
                return
              }
              setSaving(true)
              setMessage(null)
              try {
                const created = await api.createAgentWebhook({
                  name: form.name.trim(),
                  target_url: form.targetUrl.trim(),
                  events: form.events,
                  enabled: true,
                })
                setGeneratedSecret(created.webhook_secret)
                setForm(DEFAULT_FORM)
                await loadData()
                setSelectedWebhookId(created.webhook_id)
                setMessage({ type: 'success', text: '웹훅을 추가했습니다.' })
              } catch (error) {
                setMessage({
                  type: 'error',
                  text:
                    error instanceof Error
                      ? error.message
                      : '웹훅 생성에 실패했습니다.',
                })
              } finally {
                setSaving(false)
              }
            }}
          >
            웹훅 생성
          </PrimaryButton>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">등록된 웹훅</h3>
              <p className="mt-1 text-sm text-slate-500">
                HMAC-SHA256 서명 헤더와 delivery 로그를 함께 관리합니다.
              </p>
            </div>
            <select
              data-testid="webhook-delivery-filter"
              value={selectedWebhookId}
              onChange={(event) => setSelectedWebhookId(event.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="">전체 delivery 보기</option>
              {webhooks.map((webhook) => (
                <option key={webhook.webhook_id} value={webhook.webhook_id}>
                  {webhook.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            {loading ? (
              <EmptyState>웹훅 목록을 불러오는 중입니다.</EmptyState>
            ) : webhooks.length === 0 ? (
              <EmptyState>아직 등록된 웹훅이 없습니다.</EmptyState>
            ) : (
              <div className="divide-y divide-slate-200">
                {webhooks.map((webhook) => (
                  <div
                    key={webhook.webhook_id}
                    data-testid={`webhook-row-${webhook.webhook_id}`}
                    className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-start md:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-slate-900">{webhook.name}</p>
                        <Badge tone={webhook.enabled ? 'success' : 'danger'}>
                          {webhook.enabled ? '활성' : '비활성'}
                        </Badge>
                      </div>
                      <p className="mt-1 break-all text-xs text-slate-500">
                        {webhook.target_url}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        생성 {formatDate(webhook.created_at)}
                        {webhook.last_used_at
                          ? ` · 최근 전송 ${formatDate(webhook.last_used_at)}`
                          : ' · 아직 전송 없음'}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {webhook.events.map((eventName) => (
                          <Badge key={eventName}>{eventName}</Badge>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid={`webhook-revoke-${webhook.webhook_id}`}
                      onClick={async () => {
                        setSaving(true)
                        setMessage(null)
                        try {
                          await api.revokeAgentWebhook(webhook.webhook_id)
                          await loadData()
                          setMessage({ type: 'success', text: '웹훅을 폐기했습니다.' })
                        } catch (error) {
                          setMessage({
                            type: 'error',
                            text:
                              error instanceof Error
                                ? error.message
                                : '웹훅 폐기에 실패했습니다.',
                          })
                        } finally {
                          setSaving(false)
                        }
                      }}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                    >
                      폐기
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h4 className="text-sm font-semibold text-slate-900">최근 전송 기록</h4>
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
              {loading ? (
                <EmptyState>전송 기록을 불러오는 중입니다.</EmptyState>
              ) : filteredDeliveries.length === 0 ? (
                <EmptyState>표시할 delivery 로그가 없습니다.</EmptyState>
              ) : (
                <div className="divide-y divide-slate-200">
                  {filteredDeliveries.map((delivery) => {
                    const statusLabel =
                      delivery.status === 'success'
                        ? '성공'
                        : delivery.status === 'failed'
                          ? '실패'
                          : '대기 중'

                    return (
                      <div
                        key={delivery.delivery_id}
                        data-testid={`webhook-delivery-${delivery.delivery_id}`}
                        className="grid gap-3 px-4 py-4 md:grid-cols-[1.5fr_1fr_1fr] md:items-center"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{delivery.event_type}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            webhook={delivery.webhook_id} · 생성 {formatDate(delivery.created_at)}
                          </p>
                        </div>
                        <div>
                          <Badge
                            tone={
                              delivery.status === 'success'
                                ? 'success'
                                : delivery.status === 'failed'
                                  ? 'danger'
                                  : 'neutral'
                            }
                          >
                            {statusLabel}
                          </Badge>
                          {typeof delivery.response_status === 'number' && (
                            <p className="mt-1 text-xs text-slate-500">
                              HTTP {delivery.response_status}
                            </p>
                          )}
                        </div>
                        <div className="text-sm text-slate-500">
                          {delivery.error_message
                            ? delivery.error_message
                            : delivery.delivered_at
                              ? formatDate(delivery.delivered_at)
                              : '대기 중'}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  )
}

function MessageBox({ message }: { message: MessageState }) {
  if (!message) return null
  const classes =
    message.type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-red-200 bg-red-50 text-red-700'
  return <div className={`rounded-xl border px-4 py-3 text-sm ${classes}`}>{message.text}</div>
}

function PrimaryButton({
  children,
  type = 'button',
  disabled = false,
  onClick,
  testId,
}: {
  children: ReactNode
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  testId?: string
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
    >
      {children}
    </button>
  )
}

function SecretCard({
  title,
  value,
  helper,
  onCopy,
  onDismiss,
  testId,
  valueTestId,
  copyTestId,
  dismissTestId,
}: {
  title: string
  value: string
  helper: string
  onCopy: () => void
  onDismiss: () => void
  testId?: string
  valueTestId?: string
  copyTestId?: string
  dismissTestId?: string
}) {
  return (
    <div
      className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
      data-testid={testId}
    >
      <p className="font-medium">{title}</p>
      <p
        className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-slate-900"
        data-testid={valueTestId}
      >
        {value}
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onCopy}
          data-testid={copyTestId}
          className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          복사
        </button>
        <button
          type="button"
          onClick={onDismiss}
          data-testid={dismissTestId}
          className="rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          닫기
        </button>
      </div>
      <p className="mt-2 text-xs text-emerald-700">{helper}</p>
    </div>
  )
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="px-4 py-8 text-sm text-slate-500">{children}</div>
}

function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'danger'
}) {
  const classes =
    tone === 'success'
      ? 'bg-emerald-100 text-emerald-700'
      : tone === 'danger'
        ? 'bg-red-100 text-red-700'
        : 'bg-slate-100 text-slate-700'
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${classes}`}>{children}</span>
}

function formatDate(value?: string | null) {
  if (!value) return '없음'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString('ko-KR')
}
