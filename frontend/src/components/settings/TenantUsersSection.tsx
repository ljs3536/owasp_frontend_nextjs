'use client'

import { type ReactNode, useEffect, useMemo, useState } from 'react'
import * as api from '@/lib/api'

type MessageState = { type: 'success' | 'error'; text: string } | null
type UserRole = 'admin' | 'developer' | 'viewer'

const DEFAULT_INVITATION_FORM: {
  email: string
  role: UserRole
  expiresAt: string
} = {
  email: '',
  role: 'developer',
  expiresAt: '',
}

export default function TenantUsersSection({
  appOrigin,
  currentUserId,
  currentUserRole,
}: {
  appOrigin: string
  currentUserId?: string
  currentUserRole?: string
}) {
  const [users, setUsers] = useState<api.TenantUserRecord[]>([])
  const [invitations, setInvitations] = useState<api.UserInvitationRecord[]>([])
  const [roleDrafts, setRoleDrafts] = useState<Record<string, UserRole>>({})
  const [invitationForm, setInvitationForm] = useState(DEFAULT_INVITATION_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<MessageState>(null)
  const [generatedInvitationToken, setGeneratedInvitationToken] = useState<string | null>(
    null
  )

  const generatedInviteUrl = useMemo(() => {
    if (!generatedInvitationToken) return null
    return `${appOrigin}/invite?token=${encodeURIComponent(generatedInvitationToken)}`
  }, [appOrigin, generatedInvitationToken])

  async function loadData() {
    setLoading(true)
    try {
      const [usersResponse, invitationsResponse] = await Promise.all([
        api.listTenantUsers(),
        api.listUserInvitations(),
      ])
      setUsers(usersResponse.items)
      setInvitations(invitationsResponse.items)
      setRoleDrafts(
        Object.fromEntries(usersResponse.items.map((item) => [item.id, item.role as UserRole]))
      )
      setMessage(null)
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : '사용자 정보를 불러오지 못했습니다.',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentUserRole === 'admin') {
      void loadData()
    }
  }, [currentUserRole])

  if (currentUserRole !== 'admin') {
    return (
      <div className="space-y-4">
        <SectionHeader
          title="사용자 및 초대"
          description="이 기능은 테넌트 관리자만 사용할 수 있습니다."
        />
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          현재 계정은 관리자 권한이 아니라서 사용자 초대와 역할 변경을 할 수 없습니다.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="사용자 및 초대"
        description="같은 테넌트의 사용자 목록을 관리하고 초대 링크를 발급해 조직 온보딩을 진행합니다."
      />
      <MessageBox message={message} />

      {generatedInvitationToken && generatedInviteUrl && (
        <SecretCard
          title="새 초대 토큰"
          value={generatedInvitationToken}
          secondaryValue={generatedInviteUrl}
          helper="이 토큰과 링크는 다시 표시되지 않습니다. 초대받을 사용자에게 안전한 채널로 전달해 주세요."
          onCopyPrimary={async () => {
            await navigator.clipboard.writeText(generatedInvitationToken)
            setMessage({ type: 'success', text: '초대 토큰을 클립보드에 복사했습니다.' })
          }}
          onCopySecondary={async () => {
            await navigator.clipboard.writeText(generatedInviteUrl)
            setMessage({ type: 'success', text: '초대 링크를 클립보드에 복사했습니다.' })
          }}
          onDismiss={() => setGeneratedInvitationToken(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-sm font-semibold text-slate-900">새 사용자 초대</h3>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">이메일</span>
            <input
              data-testid="tenant-invite-email-input"
              value={invitationForm.email}
              onChange={(event) =>
                setInvitationForm((prev) => ({ ...prev, email: event.target.value }))
              }
              placeholder="new.user@example.com"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">권한</span>
            <select
              data-testid="tenant-invite-role-select"
              value={invitationForm.role}
              onChange={(event) =>
                setInvitationForm((prev) => ({
                  ...prev,
                  role: event.target.value as UserRole,
                }))
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="developer">developer</option>
              <option value="viewer">viewer</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              만료 시각(선택)
            </span>
            <input
              data-testid="tenant-invite-expires-at-input"
              type="datetime-local"
              value={invitationForm.expiresAt}
              onChange={(event) =>
                setInvitationForm((prev) => ({ ...prev, expiresAt: event.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <PrimaryButton
            type="button"
            testId="tenant-invite-create-button"
            disabled={saving}
            onClick={async () => {
              if (!invitationForm.email.trim()) {
                setMessage({ type: 'error', text: '초대할 이메일을 입력해 주세요.' })
                return
              }
              setSaving(true)
              setMessage(null)
              try {
                const created = await api.createUserInvitation({
                  email: invitationForm.email.trim(),
                  role: invitationForm.role,
                  expires_at: invitationForm.expiresAt
                    ? new Date(invitationForm.expiresAt).toISOString()
                    : null,
                })
                setGeneratedInvitationToken(created.invitation_token)
                setInvitationForm(DEFAULT_INVITATION_FORM)
                await loadData()
                setMessage({ type: 'success', text: '초대 토큰을 발급했습니다.' })
              } catch (error) {
                setMessage({
                  type: 'error',
                  text:
                    error instanceof Error
                      ? error.message
                      : '초대 토큰 발급에 실패했습니다.',
                })
              } finally {
                setSaving(false)
              }
            }}
          >
            초대 토큰 발급
          </PrimaryButton>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">테넌트 사용자</h3>
            <p className="mt-1 text-sm text-slate-500">
              현재 테넌트에 속한 사용자 목록과 역할을 확인하고 필요 시 권한을 조정합니다.
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {loading ? (
              <EmptyState>사용자 목록을 불러오는 중입니다.</EmptyState>
            ) : users.length === 0 ? (
              <EmptyState>아직 등록된 사용자가 없습니다.</EmptyState>
            ) : (
              <div className="divide-y divide-slate-200">
                {users.map((record) => (
                  <div
                    key={record.id}
                    data-testid={`tenant-user-row-${record.id}`}
                    className="grid gap-4 px-4 py-4 md:grid-cols-[2fr_1fr_auto]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-slate-900">{record.name}</p>
                        {record.id === currentUserId && <Badge tone="success">나</Badge>}
                      </div>
                      <p className="mt-1 break-all text-xs text-slate-500">{record.email}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        가입 {formatDate(record.created_at)} · 사용량 {record.scans_used}/
                        {record.scan_quota}
                      </p>
                    </div>
                    <div>
                      <select
                        data-testid={`tenant-user-role-select-${record.id}`}
                        value={roleDrafts[record.id] || record.role}
                        onChange={(event) =>
                          setRoleDrafts((prev) => ({
                            ...prev,
                            [record.id]: event.target.value as UserRole,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                      >
                        <option value="admin">admin</option>
                        <option value="developer">developer</option>
                        <option value="viewer">viewer</option>
                      </select>
                    </div>
                    <div className="flex items-start">
                      <PrimaryButton
                        type="button"
                        testId={`tenant-user-role-save-${record.id}`}
                        disabled={saving || (roleDrafts[record.id] || record.role) === record.role}
                        onClick={async () => {
                          setSaving(true)
                          setMessage(null)
                          try {
                            await api.updateTenantUserRole(
                              record.id,
                              roleDrafts[record.id] || record.role
                            )
                            await loadData()
                            setMessage({
                              type: 'success',
                              text: '사용자 권한을 변경했습니다.',
                            })
                          } catch (error) {
                            setMessage({
                              type: 'error',
                              text:
                                error instanceof Error
                                  ? error.message
                                  : '사용자 권한 변경에 실패했습니다.',
                            })
                          } finally {
                            setSaving(false)
                          }
                        }}
                      >
                        저장
                      </PrimaryButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h4 className="text-sm font-semibold text-slate-900">초대 이력</h4>
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
              {loading ? (
                <EmptyState>초대 목록을 불러오는 중입니다.</EmptyState>
              ) : invitations.length === 0 ? (
                <EmptyState>아직 발급한 초대가 없습니다.</EmptyState>
              ) : (
                <div className="divide-y divide-slate-200">
                  {invitations.map((invitation) => {
                    const status = invitation.accepted_at
                      ? 'accepted'
                      : invitation.revoked
                        ? 'revoked'
                        : 'pending'
                    const statusLabel =
                      status === 'accepted'
                        ? '수락됨'
                        : status === 'revoked'
                          ? '폐기됨'
                          : '대기 중'
                    return (
                      <div
                        key={invitation.invitation_id}
                        data-testid={`tenant-invitation-row-${invitation.invitation_id}`}
                        className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-slate-900">{invitation.email}</p>
                            <Badge
                              tone={
                                status === 'accepted'
                                  ? 'success'
                                  : status === 'revoked'
                                    ? 'danger'
                                    : 'neutral'
                              }
                            >
                              {statusLabel}
                            </Badge>
                            <Badge>{invitation.role}</Badge>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            생성 {formatDate(invitation.created_at)}
                            {invitation.expires_at
                              ? ` · 만료 ${formatDate(invitation.expires_at)}`
                              : ''}
                            {invitation.accepted_user_id
                              ? ` · 수락 사용자 ${invitation.accepted_user_id}`
                              : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          data-testid={`tenant-invitation-revoke-${invitation.invitation_id}`}
                          disabled={saving || status !== 'pending'}
                          onClick={async () => {
                            setSaving(true)
                            setMessage(null)
                            try {
                              await api.revokeUserInvitation(invitation.invitation_id)
                              await loadData()
                              setMessage({ type: 'success', text: '초대를 폐기했습니다.' })
                            } catch (error) {
                              setMessage({
                                type: 'error',
                                text:
                                  error instanceof Error
                                    ? error.message
                                    : '초대 폐기에 실패했습니다.',
                              })
                            } finally {
                              setSaving(false)
                            }
                          }}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          폐기
                        </button>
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

function SecretCard({
  title,
  value,
  secondaryValue,
  helper,
  onCopyPrimary,
  onCopySecondary,
  onDismiss,
}: {
  title: string
  value: string
  secondaryValue: string
  helper: string
  onCopyPrimary: () => void
  onCopySecondary: () => void
  onDismiss: () => void
}) {
  return (
    <div
      className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
      data-testid="tenant-invitation-secret-card"
    >
      <p className="font-medium">{title}</p>
      <p
        className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-slate-900"
        data-testid="tenant-invitation-token-value"
      >
        {value}
      </p>
      <p
        className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-slate-900"
        data-testid="tenant-invitation-link-value"
      >
        {secondaryValue}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopyPrimary}
          data-testid="tenant-invitation-token-copy"
          className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          토큰 복사
        </button>
        <button
          type="button"
          onClick={onCopySecondary}
          data-testid="tenant-invitation-link-copy"
          className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          링크 복사
        </button>
        <button
          type="button"
          onClick={onDismiss}
          data-testid="tenant-invitation-secret-dismiss"
          className="rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          닫기
        </button>
      </div>
      <p className="mt-2 text-xs text-emerald-700">{helper}</p>
    </div>
  )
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
