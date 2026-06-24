'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import AgentTeamsSection from '@/components/settings/AgentTeamsSection'
import TenantUsersSection from '@/components/settings/TenantUsersSection'
import AgentWebhooksSection from '@/components/settings/AgentWebhooksSection'
import { useAuth } from '@/hooks/useAuth'
import { useSubscription } from '@/hooks/useSubscription'
import * as api from '@/lib/api'

type SettingsTab =
  | 'profile'
  | 'security'
  | 'subscription'
  | 'users'
  | 'api-keys'
  | 'agent-policy'
  | 'teams'
  | 'webhooks'
  | 'agent-enrollments'
  | 'agent-registrations'

type MessageState = { type: 'success' | 'error'; text: string } | null
type PolicyFormState = Omit<api.AgentPolicy, 'tenant_id'>

const DEFAULT_POLICY_FORM: PolicyFormState = {
  default_profile: 'ci',
  result_policy: 'metadata-only',
  hash_paths: false,
  include_snippets: false,
  min_severity: 'low',
  min_confidence: 0.5,
  fail_on_severity: 'high',
  max_findings_per_scan: 10000,
}

const DEFAULT_ENROLLMENT_FORM = {
  name: '',
  allowedProjectSlug: '',
  expiresAt: '',
}

export default function SettingsPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading, isAuthenticated, refreshUser, logout } = useAuth()
  const { subscription } = useSubscription()

  const [activeTab, setActiveTab] = useState<SettingsTab>(
    ((searchParams.get('tab') as SettingsTab | null) || 'profile')
  )
  const [pageError, setPageError] = useState<string | null>(null)

  const [profileForm, setProfileForm] = useState({ name: '', company: '' })
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState<MessageState>(null)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState<MessageState>(null)

  const [apiKeys, setApiKeys] = useState<api.AgentApiKeyRecord[]>([])
  const [apiKeyName, setApiKeyName] = useState('')
  const [apiKeysMessage, setApiKeysMessage] = useState<MessageState>(null)
  const [generatedKey, setGeneratedKey] = useState<string | null>(null)

  const [policyForm, setPolicyForm] = useState<PolicyFormState>(DEFAULT_POLICY_FORM)
  const [policySaving, setPolicySaving] = useState(false)
  const [policyMessage, setPolicyMessage] = useState<MessageState>(null)

  const [enrollmentForm, setEnrollmentForm] = useState(DEFAULT_ENROLLMENT_FORM)
  const [enrollments, setEnrollments] = useState<api.AgentEnrollmentRecord[]>([])
  const [enrollmentSaving, setEnrollmentSaving] = useState(false)
  const [enrollmentMessage, setEnrollmentMessage] = useState<MessageState>(null)
  const [generatedEnrollmentToken, setGeneratedEnrollmentToken] = useState<string | null>(null)

  const [registrations, setRegistrations] = useState<api.AgentRegistrationRecord[]>([])
  const [registrationMessage, setRegistrationMessage] = useState<MessageState>(null)
  const [rotatedKey, setRotatedKey] = useState<{ agentName: string; apiKey: string } | null>(null)

  const [agentAdminLoading, setAgentAdminLoading] = useState(false)

  const availableTabs = useMemo<Array<{ id: SettingsTab; label: string }>>(
    () => [
      ...(user?.role === 'admin' ? [{ id: 'users' as const, label: '사용자/초대' }] : []),
      { id: 'profile', label: '프로필' },
      { id: 'security', label: '비밀번호' },
      { id: 'subscription', label: '구독' },
      { id: 'api-keys', label: 'API 키' },
      { id: 'agent-policy', label: '에이전트 정책' },
      { id: 'teams', label: '팀' },
      { id: 'webhooks', label: '웹훅' },
      { id: 'agent-enrollments', label: '등록 토큰' },
      { id: 'agent-registrations', label: '등록된 에이전트' },
    ],
    [user?.role]
  )

  const validTabIds = useMemo(() => new Set(availableTabs.map((tab) => tab.id)), [availableTabs])

  const serverUrl = useMemo(() => {
    if (api.API_URL) return api.API_URL
    if (typeof window !== 'undefined') return window.location.origin
    return 'https://scanner.example.com'
  }, [])

  const loadAgentAdminData = useCallback(async () => {
    if (!isAuthenticated) return
    setAgentAdminLoading(true)
    try {
      const [policyResponse, keysResponse, enrollmentsResponse, registrationsResponse] = await Promise.all([
        api.getAgentPolicy(),
        api.listAgentApiKeys(),
        api.listAgentEnrollments(),
        api.listAgentRegistrations(),
      ])
      setPolicyForm({
        default_profile: policyResponse.default_profile,
        result_policy: policyResponse.result_policy,
        hash_paths: policyResponse.hash_paths,
        include_snippets: policyResponse.include_snippets,
        min_severity: policyResponse.min_severity,
        min_confidence: policyResponse.min_confidence,
        fail_on_severity: policyResponse.fail_on_severity,
        max_findings_per_scan: policyResponse.max_findings_per_scan,
      })
      setApiKeys(keysResponse.items)
      setEnrollments(enrollmentsResponse.items)
      setRegistrations(registrationsResponse.items)
      setPageError(null)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : '운영 설정 정보를 불러오지 못했습니다.')
    } finally {
      setAgentAdminLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', company: user.company || '' })
    }
  }, [user])

  useEffect(() => {
    const requestedTab = searchParams.get('tab') as SettingsTab | null
    if (requestedTab && validTabIds.has(requestedTab) && requestedTab !== activeTab) {
      setActiveTab(requestedTab)
    }
  }, [activeTab, searchParams, validTabIds])

  useEffect(() => {
    if (!validTabIds.has(activeTab)) {
      const fallbackTab = availableTabs[0]?.id || 'profile'
      if (fallbackTab !== activeTab) {
        setActiveTab(fallbackTab)
      }
    }
  }, [activeTab, availableTabs, validTabIds])

  useEffect(() => {
    if (isLoading || !isAuthenticated || !validTabIds.has(activeTab)) return
    const nextParams = new URLSearchParams(searchParams.toString())
    if (activeTab === 'profile') {
      nextParams.delete('tab')
    } else {
      nextParams.set('tab', activeTab)
    }
    const next = nextParams.toString() ? `/settings?${nextParams.toString()}` : '/settings'
    const current = searchParams.toString() ? `/settings?${searchParams.toString()}` : '/settings'
    if (next !== current) {
      router.replace(next, { scroll: false })
    }
  }, [activeTab, isAuthenticated, isLoading, router, searchParams, validTabIds])

  useEffect(() => {
    void loadAgentAdminData()
  }, [loadAgentAdminData])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-600 border-t-transparent" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20">
        <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-700">운영 설정</p>
            <h1 className="mt-3 text-2xl font-semibold text-slate-900">로그인이 필요합니다</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              API 키, 팀, 웹훅, 에이전트 정책은 계정 권한이 필요한 운영 기능입니다.
              로그인 후 다시 접근하세요.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
            >
              홈에서 로그인하기
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const tabs: Array<{ id: SettingsTab; label: string }> = [
    ...(user?.role === 'admin' ? [{ id: 'users' as const, label: '사용자/초대' }] : []),
    { id: 'profile', label: '프로필' },
    { id: 'security', label: '비밀번호' },
    { id: 'subscription', label: '구독' },
    { id: 'api-keys', label: 'API 키' },
    { id: 'agent-policy', label: '에이전트 정책' },
    { id: 'teams', label: '팀' },
    { id: 'webhooks', label: '웹훅' },
    { id: 'agent-enrollments', label: '등록 토큰' },
    { id: 'agent-registrations', label: '등록된 에이전트' },
  ]

  const copyText = async (value: string, onSuccess: (message: MessageState) => void, successText: string) => {
    try {
      await navigator.clipboard.writeText(value)
      onSuccess({ type: 'success', text: successText })
    } catch {
      setPageError('클립보드에 복사하지 못했습니다. 직접 복사해 주세요.')
    }
  }

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfileSaving(true)
    setProfileMessage(null)
    try {
      await api.updateProfile(profileForm)
      await refreshUser()
      setProfileMessage({ type: 'success', text: '프로필 정보를 저장했습니다.' })
    } catch (error) {
      setProfileMessage({ type: 'error', text: error instanceof Error ? error.message : '프로필 저장에 실패했습니다.' })
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordMessage(null)
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({ type: 'error', text: '새 비밀번호와 확인 값이 일치하지 않습니다.' })
      return
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordMessage({ type: 'error', text: '비밀번호는 최소 8자 이상이어야 합니다.' })
      return
    }
    setPasswordSaving(true)
    try {
      await api.changePassword(passwordForm.currentPassword, passwordForm.newPassword)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordMessage({ type: 'success', text: '비밀번호를 변경했습니다.' })
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error instanceof Error ? error.message : '비밀번호 변경에 실패했습니다.' })
    } finally {
      setPasswordSaving(false)
    }
  }

  const handleManageSubscription = async () => {
    try {
      const { portal_url } = await api.createPortalSession()
      window.location.href = portal_url
    } catch (error) {
      setPageError(error instanceof Error ? error.message : '결제 포털로 이동하지 못했습니다.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20">
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:border-slate-400">
              대시보드로
            </Link>
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-700">운영</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">운영 및 보안 설정</h1>
            </div>
          </div>
          <button onClick={() => void logout()} className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100">
            로그아웃
          </button>
        </div>

        {pageError && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{pageError}</div>}

        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`settings-tab-${tab.id}`}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors ${
                  activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </aside>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSubmit} className="space-y-5">
                <SectionHeader title="프로필" description="조직명과 사용자 정보를 최신 상태로 유지합니다." />
                <MessageBox message={profileMessage} />
                <Field label="이메일">
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500"
                  />
                </Field>
                <Field label="이름">
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(event) => setProfileForm((prev) => ({ ...prev, name: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </Field>
                <Field label="회사">
                  <input
                    type="text"
                    value={profileForm.company}
                    onChange={(event) => setProfileForm((prev) => ({ ...prev, company: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </Field>
                <PrimaryButton type="submit" disabled={profileSaving}>
                  {profileSaving ? '저장 중...' : '프로필 저장'}
                </PrimaryButton>
              </form>
            )}

            {activeTab === 'security' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                <SectionHeader title="비밀번호" description="운영 계정의 인증 정보를 주기적으로 교체하세요." />
                <MessageBox message={passwordMessage} />
                <Field label="현재 비밀번호">
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(event) => setPasswordForm((prev) => ({ ...prev, currentPassword: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </Field>
                <Field label="새 비밀번호">
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(event) => setPasswordForm((prev) => ({ ...prev, newPassword: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </Field>
                <Field label="새 비밀번호 확인">
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(event) => setPasswordForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </Field>
                <PrimaryButton type="submit" disabled={passwordSaving}>
                  {passwordSaving ? '변경 중...' : '비밀번호 변경'}
                </PrimaryButton>
              </form>
            )}

            {activeTab === 'subscription' && (
              <div className="space-y-5">
                <SectionHeader title="구독" description="현재 플랜, 사용량, 결제 주기를 확인합니다." />
                <div className="grid gap-4 md:grid-cols-2">
                  <InfoCard label="현재 플랜" value={subscription?.plan_name || user?.plan || 'Free'} />
                  <InfoCard label="사용량" value={`${user?.scans_used || 0} / ${user?.scan_quota || 100}`} helper="이번 달 기준" />
                </div>
                {subscription && (
                  <InfoCard
                    label="다음 결제일"
                    value={new Date(subscription.current_period_end).toLocaleDateString('ko-KR')}
                  />
                )}
                <PrimaryButton type="button" onClick={handleManageSubscription}>
                  구독 관리
                </PrimaryButton>
              </div>
            )}

            {activeTab === 'users' && (
              <TenantUsersSection
                appOrigin={typeof window !== 'undefined' ? window.location.origin : serverUrl}
                currentUserId={user?.id}
                currentUserRole={user?.role}
              />
            )}

            {activeTab === 'api-keys' && (
              <ApiKeysSection
                apiKeys={apiKeys}
                apiKeyName={apiKeyName}
                agentAdminLoading={agentAdminLoading}
                generatedKey={generatedKey}
                message={apiKeysMessage}
                onApiKeyNameChange={setApiKeyName}
                onCreateApiKey={async () => {
                  if (!apiKeyName.trim()) {
                    setApiKeysMessage({ type: 'error', text: 'API 키 이름을 입력해 주세요.' })
                    return
                  }
                  setApiKeysMessage(null)
                  try {
                    const record = await api.createAgentApiKey({ name: apiKeyName.trim(), role: 'api' })
                    setGeneratedKey(record.api_key)
                    setApiKeyName('')
                    await loadAgentAdminData()
                    setApiKeysMessage({ type: 'success', text: '새 API 키를 발급했습니다.' })
                  } catch (error) {
                    setApiKeysMessage({ type: 'error', text: error instanceof Error ? error.message : 'API 키 발급에 실패했습니다.' })
                  }
                }}
                onCopyGeneratedKey={() => generatedKey && void copyText(generatedKey, setApiKeysMessage, '새 API 키를 클립보드에 복사했습니다.')}
                onDismissGeneratedKey={() => setGeneratedKey(null)}
                onRevokeApiKey={async (keyId) => {
                  try {
                    await api.revokeAgentApiKey(keyId)
                    await loadAgentAdminData()
                    setApiKeysMessage({ type: 'success', text: 'API 키를 폐기했습니다.' })
                  } catch (error) {
                    setApiKeysMessage({ type: 'error', text: error instanceof Error ? error.message : 'API 키 폐기에 실패했습니다.' })
                  }
                }}
                serverUrl={serverUrl}
              />
            )}

            {activeTab === 'agent-policy' && (
              <form
                onSubmit={async (event) => {
                  event.preventDefault()
                  setPolicySaving(true)
                  setPolicyMessage(null)
                  try {
                    const updated = await api.updateAgentPolicy(policyForm)
                    setPolicyForm({
                      default_profile: updated.default_profile,
                      result_policy: updated.result_policy,
                      hash_paths: updated.hash_paths,
                      include_snippets: updated.include_snippets,
                      min_severity: updated.min_severity,
                      min_confidence: updated.min_confidence,
                      fail_on_severity: updated.fail_on_severity,
                      max_findings_per_scan: updated.max_findings_per_scan,
                    })
                    setPolicyMessage({ type: 'success', text: '에이전트 기본 정책을 저장했습니다.' })
                  } catch (error) {
                    setPolicyMessage({ type: 'error', text: error instanceof Error ? error.message : '에이전트 정책 저장에 실패했습니다.' })
                  } finally {
                    setPolicySaving(false)
                  }
                }}
                className="space-y-5"
              >
                <SectionHeader title="에이전트 정책" description="metadata-only, 경로 해시, 심각도 기준 같은 조직 기본값을 관리합니다." />
                <MessageBox message={policyMessage} />
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="기본 프로필">
                    <select
                      value={policyForm.default_profile}
                      onChange={(event) => setPolicyForm((prev) => ({ ...prev, default_profile: event.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    >
                      <option value="ci">ci</option>
                      <option value="ci_fast">ci_fast</option>
                      <option value="default">default</option>
                      <option value="enterprise_default">enterprise_default</option>
                    </select>
                  </Field>
                  <Field label="결과 정책">
                    <select
                      value={policyForm.result_policy}
                      onChange={(event) => setPolicyForm((prev) => ({ ...prev, result_policy: event.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    >
                      <option value="metadata-only">metadata-only</option>
                      <option value="snippet-allowed">snippet-allowed</option>
                    </select>
                  </Field>
                  <Field label="최소 severity">
                    <select
                      value={policyForm.min_severity}
                      onChange={(event) => setPolicyForm((prev) => ({ ...prev, min_severity: event.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    >
                      <option value="low">low</option>
                      <option value="medium">medium</option>
                      <option value="high">high</option>
                      <option value="critical">critical</option>
                    </select>
                  </Field>
                  <Field label="실패 임계치">
                    <select
                      value={policyForm.fail_on_severity}
                      onChange={(event) => setPolicyForm((prev) => ({ ...prev, fail_on_severity: event.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    >
                      <option value="never">never</option>
                      <option value="critical">critical</option>
                      <option value="high">high</option>
                      <option value="medium">medium</option>
                      <option value="low">low</option>
                    </select>
                  </Field>
                  <Field label="최소 confidence">
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.1"
                      value={policyForm.min_confidence}
                      onChange={(event) => setPolicyForm((prev) => ({ ...prev, min_confidence: Number(event.target.value) }))}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    />
                  </Field>
                  <Field label="최대 findings">
                    <input
                      type="number"
                      min="1"
                      max="1000000"
                      value={policyForm.max_findings_per_scan}
                      onChange={(event) => setPolicyForm((prev) => ({ ...prev, max_findings_per_scan: Number(event.target.value) }))}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    />
                  </Field>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <ToggleField label="경로 해시" description="repo-relative path를 sha256 해시로 바꿔 저장합니다." checked={policyForm.hash_paths} onChange={(checked) => setPolicyForm((prev) => ({ ...prev, hash_paths: checked }))} />
                  <ToggleField label="코드 스니펫 허용" description="기본 SaaS 경로에서는 false 유지가 권장됩니다." checked={policyForm.include_snippets} onChange={(checked) => setPolicyForm((prev) => ({ ...prev, include_snippets: checked }))} />
                </div>
                <PrimaryButton type="submit" disabled={policySaving}>
                  {policySaving ? '저장 중...' : '에이전트 정책 저장'}
                </PrimaryButton>
              </form>
            )}

            {activeTab === 'teams' && <AgentTeamsSection serverUrl={serverUrl} />}

            {activeTab === 'webhooks' && <AgentWebhooksSection />}

            {activeTab === 'agent-enrollments' && (
              <EnrollmentSection
                enrollments={enrollments}
                enrollmentForm={enrollmentForm}
                enrollmentSaving={enrollmentSaving}
                generatedEnrollmentToken={generatedEnrollmentToken}
                loading={agentAdminLoading}
                message={enrollmentMessage}
                onFormChange={setEnrollmentForm}
                onCreate={async (event) => {
                  event.preventDefault()
                  if (!enrollmentForm.name.trim()) {
                    setEnrollmentMessage({ type: 'error', text: '등록 토큰 이름을 입력해 주세요.' })
                    return
                  }
                  setEnrollmentSaving(true)
                  setEnrollmentMessage(null)
                  try {
                    const record = await api.createAgentEnrollment({
                      name: enrollmentForm.name.trim(),
                      allowed_project_slug: enrollmentForm.allowedProjectSlug.trim() || null,
                      expires_at: enrollmentForm.expiresAt ? new Date(enrollmentForm.expiresAt).toISOString() : null,
                    })
                    setGeneratedEnrollmentToken(record.enrollment_token)
                    setEnrollmentForm(DEFAULT_ENROLLMENT_FORM)
                    await loadAgentAdminData()
                    setEnrollmentMessage({ type: 'success', text: '등록 토큰을 발급했습니다.' })
                  } catch (error) {
                    setEnrollmentMessage({ type: 'error', text: error instanceof Error ? error.message : '등록 토큰 발급에 실패했습니다.' })
                  } finally {
                    setEnrollmentSaving(false)
                  }
                }}
                onCopyToken={() => generatedEnrollmentToken && void copyText(generatedEnrollmentToken, setEnrollmentMessage, '등록 토큰을 클립보드에 복사했습니다.')}
                onDismissToken={() => setGeneratedEnrollmentToken(null)}
                onRevoke={async (enrollmentId) => {
                  try {
                    await api.revokeAgentEnrollment(enrollmentId)
                    await loadAgentAdminData()
                    setEnrollmentMessage({ type: 'success', text: '등록 토큰을 폐기했습니다.' })
                  } catch (error) {
                    setEnrollmentMessage({ type: 'error', text: error instanceof Error ? error.message : '등록 토큰 폐기에 실패했습니다.' })
                  }
                }}
                serverUrl={serverUrl}
              />
            )}

            {activeTab === 'agent-registrations' && (
              <RegistrationSection
                registrations={registrations}
                loading={agentAdminLoading}
                message={registrationMessage}
                rotatedKey={rotatedKey}
                onCopyRotatedKey={() => rotatedKey && void copyText(rotatedKey.apiKey, setRegistrationMessage, '새 에이전트 API 키를 클립보드에 복사했습니다.')}
                onDismissRotatedKey={() => setRotatedKey(null)}
                onRotate={async (agentId, agentName) => {
                  setRegistrationMessage(null)
                  try {
                    const response = await api.rotateAgentRegistrationKey(agentId)
                    setRotatedKey({ agentName, apiKey: response.api_key })
                    await loadAgentAdminData()
                    setRegistrationMessage({ type: 'success', text: `${agentName} 키를 교체했습니다.` })
                  } catch (error) {
                    setRegistrationMessage({ type: 'error', text: error instanceof Error ? error.message : '에이전트 키 교체에 실패했습니다.' })
                  }
                }}
                serverUrl={serverUrl}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

function ApiKeysSection({
  apiKeys,
  apiKeyName,
  agentAdminLoading,
  generatedKey,
  message,
  onApiKeyNameChange,
  onCreateApiKey,
  onCopyGeneratedKey,
  onDismissGeneratedKey,
  onRevokeApiKey,
  serverUrl,
}: {
  apiKeys: api.AgentApiKeyRecord[]
  apiKeyName: string
  agentAdminLoading: boolean
  generatedKey: string | null
  message: MessageState
  onApiKeyNameChange: (value: string) => void
  onCreateApiKey: () => void
  onCopyGeneratedKey: () => void
  onDismissGeneratedKey: () => void
  onRevokeApiKey: (keyId: string) => void | Promise<void>
  serverUrl: string
}) {
  return (
    <div className="space-y-5">
      <SectionHeader title="API 키" description="CLI, GitLab Runner, 내부 자동화에서 사용할 에이전트 키를 관리합니다." />
      <MessageBox message={message} />
      {generatedKey && (
        <SecretCard title="새 API 키가 발급되었습니다." value={generatedKey} helper="이 값은 다시 표시되지 않습니다. 안전한 저장소에 즉시 보관하세요." onCopy={onCopyGeneratedKey} onDismiss={onDismissGeneratedKey} testId="generated-api-key-card" valueTestId="generated-api-key-value" copyTestId="generated-api-key-copy" dismissTestId="generated-api-key-dismiss" />
      )}
      <div className="flex flex-col gap-3 md:flex-row">
        <input
          data-testid="api-key-name-input"
          type="text"
          value={apiKeyName}
          onChange={(event) => onApiKeyNameChange(event.target.value)}
          placeholder="예: GitLab Production Runner"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
        />
        <PrimaryButton type="button" onClick={onCreateApiKey}>새 API 키 발급</PrimaryButton>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        {agentAdminLoading ? <EmptyState>API 키 목록을 불러오는 중입니다.</EmptyState> : apiKeys.length === 0 ? <EmptyState>발급된 API 키가 없습니다.</EmptyState> : (
          <div className="divide-y divide-slate-200">
            {apiKeys.map((record) => (
              <div key={record.key_id} className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-medium text-slate-900">{record.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    role={record.role} · 생성 {formatDate(record.created_at)}
                    {record.last_used_at ? ` · 최근 사용 ${formatDate(record.last_used_at)}` : ' · 아직 사용되지 않음'}
                  </p>
                </div>
                <button type="button" onClick={() => void onRevokeApiKey(record.key_id)} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100">폐기</button>
              </div>
            ))}
          </div>
        )}
      </div>
      <CodeBlock code={`python -m unified_analyzers.cli scan . \\\n  --profile ci \\\n  --upload-results \\\n  --server-url ${serverUrl} \\\n  --api-key YOUR_AGENT_KEY \\\n  --project-slug team/repo \\\n  --source-kind gitlab_runner`} />
    </div>
  )
}

function EnrollmentSection({
  enrollments,
  enrollmentForm,
  enrollmentSaving,
  generatedEnrollmentToken,
  loading,
  message,
  onFormChange,
  onCreate,
  onCopyToken,
  onDismissToken,
  onRevoke,
  serverUrl,
}: {
  enrollments: api.AgentEnrollmentRecord[]
  enrollmentForm: typeof DEFAULT_ENROLLMENT_FORM
  enrollmentSaving: boolean
  generatedEnrollmentToken: string | null
  loading: boolean
  message: MessageState
  onFormChange: (value: typeof DEFAULT_ENROLLMENT_FORM) => void
  onCreate: (event: React.FormEvent<HTMLFormElement>) => void | Promise<void>
  onCopyToken: () => void
  onDismissToken: () => void
  onRevoke: (enrollmentId: string) => void | Promise<void>
  serverUrl: string
}) {
  return (
    <div className="space-y-5">
      <SectionHeader title="등록 토큰" description="새 에이전트가 스스로 API 키를 교환할 수 있도록 일회용 등록 토큰을 발급합니다." />
      <MessageBox message={message} />
      {generatedEnrollmentToken && (
        <SecretCard title="등록 토큰이 발급되었습니다." value={generatedEnrollmentToken} helper="이 값은 다시 표시되지 않습니다. agent-enroll 명령에 한 번만 사용할 수 있습니다." onCopy={onCopyToken} onDismiss={onDismissToken} testId="enrollment-token-card" valueTestId="enrollment-token-value" copyTestId="enrollment-token-copy" dismissTestId="enrollment-token-dismiss" />
      )}
      <form onSubmit={(event) => void onCreate(event)} className="grid gap-4 md:grid-cols-3">
        <Field label="토큰 이름">
          <input data-testid="enrollment-name-input" type="text" value={enrollmentForm.name} onChange={(event) => onFormChange({ ...enrollmentForm, name: event.target.value })} placeholder="예: finance-runner-01" className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" />
        </Field>
        <Field label="허용 프로젝트 슬러그">
          <input data-testid="enrollment-project-slug-input" type="text" value={enrollmentForm.allowedProjectSlug} onChange={(event) => onFormChange({ ...enrollmentForm, allowedProjectSlug: event.target.value })} placeholder="team/repo" className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" />
        </Field>
        <Field label="만료 시각(선택)">
          <input data-testid="enrollment-expires-at-input" type="datetime-local" value={enrollmentForm.expiresAt} onChange={(event) => onFormChange({ ...enrollmentForm, expiresAt: event.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" />
        </Field>
        <div className="md:col-span-3"><PrimaryButton type="submit" disabled={enrollmentSaving} testId="enrollment-create-button">{enrollmentSaving ? '발급 중...' : '등록 토큰 발급'}</PrimaryButton></div>
      </form>
      <CodeBlock code={`python -m unified_analyzers.cli agent-enroll \\\n  --server-url ${serverUrl} \\\n  --enrollment-token ENROLLMENT_TOKEN \\\n  --agent-name regulated-runner-01 \\\n  --project-slug team/repo \\\n  --source-kind gitlab_runner`} />
      <div className="overflow-hidden rounded-xl border border-slate-200">
        {loading ? <EmptyState>등록 토큰 목록을 불러오는 중입니다.</EmptyState> : enrollments.length === 0 ? <EmptyState>아직 발급된 등록 토큰이 없습니다.</EmptyState> : (
          <div className="divide-y divide-slate-200">
            {enrollments.map((record) => (
              <div key={record.enrollment_id} className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-900">{record.name}</p>
                    {record.revoked ? <Badge tone="danger">폐기됨</Badge> : record.used_at ? <Badge tone="success">사용 완료</Badge> : <Badge>대기 중</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    프로젝트={record.allowed_project_slug || '제한 없음'} · 생성 {formatDate(record.created_at)}
                    {record.expires_at ? ` · 만료 ${formatDate(record.expires_at)}` : ''}
                  </p>
                  {record.registered_agent_id && <p className="mt-1 text-xs text-slate-500">등록된 에이전트: {record.registered_agent_id}</p>}
                </div>
                <button type="button" disabled={record.revoked || Boolean(record.used_at)} onClick={() => void onRevoke(record.enrollment_id)} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400">폐기</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function RegistrationSection({
  registrations,
  loading,
  message,
  rotatedKey,
  onCopyRotatedKey,
  onDismissRotatedKey,
  onRotate,
  serverUrl,
}: {
  registrations: api.AgentRegistrationRecord[]
  loading: boolean
  message: MessageState
  rotatedKey: { agentName: string; apiKey: string } | null
  onCopyRotatedKey: () => void
  onDismissRotatedKey: () => void
  onRotate: (agentId: string, agentName: string) => void | Promise<void>
  serverUrl: string
}) {
  return (
    <div className="space-y-5">
      <SectionHeader title="등록된 에이전트" description="등록된 에이전트의 바인딩 상태를 확인하고 필요할 때 키를 교체합니다." />
      <MessageBox message={message} />
      {rotatedKey && <SecretCard title={`${rotatedKey.agentName} 새 API 키`} value={rotatedKey.apiKey} helper="이 값은 다시 표시되지 않습니다. 교체와 동시에 이전 키는 즉시 무효화됩니다." onCopy={onCopyRotatedKey} onDismiss={onDismissRotatedKey} testId="rotated-agent-key-card" valueTestId="rotated-agent-key-value" copyTestId="rotated-agent-key-copy" dismissTestId="rotated-agent-key-dismiss" />}
      <CodeBlock code={`python -m unified_analyzers.cli agent-rotate-key \\\n  --server-url ${serverUrl} \\\n  --api-key CURRENT_AGENT_KEY \\\n  --agent-id AGENT_ID`} />
      <div className="overflow-hidden rounded-xl border border-slate-200">
        {loading ? <EmptyState>등록된 에이전트 목록을 불러오는 중입니다.</EmptyState> : registrations.length === 0 ? <EmptyState>아직 등록된 에이전트가 없습니다.</EmptyState> : (
          <div className="divide-y divide-slate-200">
            {registrations.map((record) => (
              <div
                key={record.agent_id}
                data-testid={`agent-registration-${record.agent_id}`}
                className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-start md:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-900">{record.agent_name}</p>
                    <Badge tone={record.source_kind === 'gitlab_runner' ? 'success' : 'neutral'}>
                      {record.source_kind === 'gitlab_runner' ? 'GitLab Runner' : '로컬 에이전트'}
                    </Badge>
                  </div>
                  <p className="mt-1 break-all text-xs text-slate-500">agent_id={record.agent_id} · host={record.host_fingerprint}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    프로젝트={record.project_slug || '제한 없음'} · 생성 {formatDate(record.created_at)}
                    {record.last_seen_at ? ` · 최근 보고 ${formatDate(record.last_seen_at)}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  data-testid={`rotate-key-${record.agent_id}`}
                  onClick={() => void onRotate(record.agent_id, record.agent_name)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-900"
                >
                  키 교체
                </button>
              </div>
            ))}
          </div>
        )}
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  )
}

function ToggleField({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3">
      <div>
        <p className="font-medium text-slate-900">{label}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500" />
    </label>
  )
}

function InfoCard({ label, value, helper }: { label: string; value: string; helper?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
      {helper && <p className="mt-2 text-xs text-slate-500">{helper}</p>}
    </div>
  )
}

function MessageBox({ message }: { message: MessageState }) {
  if (!message) return null
  const classes = message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'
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
    <button type={type} disabled={disabled} onClick={onClick} data-testid={testId} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400">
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
    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" data-testid={testId}>
      <p className="font-medium">{title}</p>
      <p className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-slate-900" data-testid={valueTestId}>{value}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onCopy} data-testid={copyTestId} className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100">복사</button>
        <button type="button" onClick={onDismiss} data-testid={dismissTestId} className="rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100">닫기</button>
      </div>
      <p className="mt-2 text-xs text-emerald-700">{helper}</p>
    </div>
  )
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-6 text-cyan-200">
      <code>{code}</code>
    </pre>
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
