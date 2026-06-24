'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useSubscription } from '@/hooks/useSubscription'
import {
  getAgentScanStats,
  listAgentApiKeys,
  listAgentTeams,
  type AgentScanStats,
} from '@/lib/api'

type ChecklistStep = {
  id: 'workspace' | 'api-key' | 'team' | 'scan'
  title: string
  description: string
  complete: boolean
  href: string
  actionLabel: string
}

const EMPTY_SCAN_STATS: AgentScanStats = {
  total_scans: 0,
  total_issues: 0,
  project_count: 0,
  latest_scan_at: null,
  source_breakdown: {},
  category_totals: {},
  type_totals: {},
  severity_totals: {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
    INFO: 0,
  },
}

function OnboardingPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading, isAuthenticated } = useAuth()
  const { subscription, isLoading: isSubscriptionLoading } = useSubscription()

  const [apiKeyCount, setApiKeyCount] = useState(0)
  const [teamCount, setTeamCount] = useState(0)
  const [scanStats, setScanStats] = useState<AgentScanStats>(EMPTY_SCAN_STATS)
  const [localScanCount, setLocalScanCount] = useState(0)
  const [pageError, setPageError] = useState<string | null>(null)
  const [isPageLoading, setIsPageLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/')
    }
  }, [isAuthenticated, isLoading, router])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const saved = window.localStorage.getItem('scanHistory')
      if (!saved) return
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) {
        setLocalScanCount(parsed.length)
      }
    } catch {
      setLocalScanCount(0)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadOnboardingState() {
      if (!isAuthenticated) return
      setIsPageLoading(true)
      try {
        const [apiKeysResponse, teamsResponse, scanStatsResponse] = await Promise.all([
          listAgentApiKeys(),
          listAgentTeams(),
          getAgentScanStats(),
        ])
        if (!active) return
        setApiKeyCount(apiKeysResponse.count)
        setTeamCount(teamsResponse.count)
        setScanStats(scanStatsResponse)
        setPageError(null)
      } catch (error) {
        if (!active) return
        setPageError(error instanceof Error ? error.message : '온보딩 상태를 불러오지 못했습니다.')
      } finally {
        if (active) {
          setIsPageLoading(false)
        }
      }
    }

    void loadOnboardingState()
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const hasWorkspaceProfile = Boolean(user?.name?.trim() && user?.tenant_id)
  const hasFirstScan = scanStats.total_scans > 0 || localScanCount > 0
  const inviteFlow = searchParams.get('from') === 'invite'
  const isAdmin = user?.role === 'admin'

  const steps = useMemo<ChecklistStep[]>(() => {
    if (isAdmin) {
      return [
        {
          id: 'workspace',
          title: '워크스페이스 확인',
          description: '프로필과 테넌트 정보를 확인하고 기본 작업 환경이 준비됐는지 점검합니다.',
          complete: hasWorkspaceProfile,
          href: '/settings?tab=profile',
          actionLabel: '프로필 확인',
        },
        {
          id: 'api-key',
          title: 'API 키 준비',
          description: 'CLI, GitLab Runner, 자동화 업로드에서 사용할 API 키를 발급합니다.',
          complete: apiKeyCount > 0,
          href: '/settings?tab=api-keys',
          actionLabel: 'API 키 발급',
        },
        {
          id: 'team',
          title: '팀과 사용자 구성',
          description: '팀을 만들고 사용자 초대를 발급해 테넌트 운영 범위를 정리합니다.',
          complete: teamCount > 0,
          href: '/settings?tab=users',
          actionLabel: '초대와 팀 관리',
        },
        {
          id: 'scan',
          title: '첫 스캔 실행',
          description: '코드 붙여넣기, 파일 업로드, CLI 업로드 중 하나로 첫 스캔을 실행합니다.',
          complete: hasFirstScan,
          href: '/scan',
          actionLabel: '스캔 시작',
        },
      ]
    }

    return [
      {
        id: 'workspace',
        title: '워크스페이스 확인',
        description: '프로필과 테넌트 정보를 확인하고 현재 역할 범위를 점검합니다.',
        complete: hasWorkspaceProfile,
        href: '/settings?tab=profile',
        actionLabel: '프로필 확인',
      },
      {
        id: 'api-key',
        title: '실행 가이드 확인',
        description: 'CLI 예시와 브라우저 스캔 경로를 확인한 뒤, 가장 쉬운 방식으로 첫 스캔을 선택합니다.',
        complete: true,
        href: '/getting-started',
        actionLabel: 'CLI 가이드',
      },
      {
        id: 'team',
        title: '첫 스캔 실행',
        description: '코드 붙여넣기나 파일 업로드로 결과를 한 번 확인합니다.',
        complete: hasFirstScan,
        href: '/scan',
        actionLabel: '스캔 시작',
      },
      {
        id: 'scan',
        title: '결과와 대시보드 확인',
        description: '최근 결과, 정책, SBOM 링크를 대시보드에서 확인합니다.',
        complete: hasFirstScan,
        href: '/dashboard',
        actionLabel: '대시보드 보기',
      },
    ]
  }, [apiKeyCount, hasFirstScan, hasWorkspaceProfile, isAdmin, teamCount])

  const completedCount = steps.filter((step) => step.complete).length
  const progressPercent = Math.round((completedCount / steps.length) * 100)
  const nextStep = steps.find((step) => !step.complete) || null
  const latestActivity = scanStats.latest_scan_at
    ? formatDateTime(scanStats.latest_scan_at)
    : localScanCount > 0
      ? '브라우저 최근 스캔 기록에 결과가 있습니다.'
      : '아직 실행된 스캔이 없습니다.'

  if (isLoading || isPageLoading || isSubscriptionLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 pt-16 lg:pt-20">
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent" />
          온보딩 상태를 불러오는 중입니다.
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) return null

  return (
    <div className="min-h-screen bg-slate-950 px-4 pt-16 lg:pt-20 pb-10 text-slate-100" data-testid="onboarding-page">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-400">
              Onboarding
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-white">가입부터 첫 스캔까지 한 번에 연결합니다</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
              기존 설정, 스캔, 대시보드 화면을 다시 만들지 않고 현재 계정 상태에 맞춰 다음 작업만 안내합니다.
              {inviteFlow && ' 초대 수락이 끝났으니 아래 체크리스트부터 바로 진행하면 됩니다.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
            >
              대시보드
            </Link>
            <Link
              href="/getting-started"
              className="rounded-xl border border-cyan-700 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-200 transition-colors hover:border-cyan-500 hover:text-cyan-100"
            >
              CLI 가이드
            </Link>
          </div>
        </div>

        {pageError && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-200">
            {pageError}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">온보딩 체크리스트</h2>
                <p className="mt-2 text-sm text-slate-400">
                  현재 진행률 {completedCount}/{steps.length} · 완료율 {progressPercent}%
                </p>
              </div>
              <div className="min-w-[220px]">
                <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                  <div
                    data-testid="onboarding-progress"
                    className="h-full rounded-full bg-cyan-500 transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  data-testid={`onboarding-step-${step.id}`}
                  className={`rounded-2xl border p-5 ${
                    step.complete
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-200">
                          {index + 1}
                        </span>
                        <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                            step.complete
                              ? 'bg-emerald-400/15 text-emerald-200'
                              : 'bg-amber-400/15 text-amber-200'
                          }`}
                        >
                          {step.complete ? '완료' : '필요'}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-300">{step.description}</p>
                    </div>
                    <Link
                      href={step.href}
                      className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-500 hover:text-white"
                    >
                      {step.actionLabel}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
              <h2 className="text-lg font-semibold text-white">현재 상태</h2>
              <div className="mt-4 grid gap-3">
                <MetricCard label="요금제" value={subscription?.plan_name || user.plan || 'Free'} helper="현재 구독 상태" />
                <MetricCard label="역할" value={user.role} helper={`테넌트 ${user.tenant_id}`} />
                <MetricCard label="API 키" value={String(apiKeyCount)} helper="자동화 업로드 준비 상태" />
                <MetricCard label="팀" value={String(teamCount)} helper="관리 중인 팀 수" />
                <MetricCard label="스캔" value={String(Math.max(scanStats.total_scans, localScanCount))} helper="누적 실행 기록" />
              </div>
            </section>

            <section className="rounded-3xl border border-cyan-500/30 bg-cyan-500/10 p-6 shadow-xl">
              <h2 className="text-lg font-semibold text-white">다음 추천 작업</h2>
              {nextStep ? (
                <>
                  <p className="mt-3 text-sm leading-6 text-slate-200">
                    지금은 <strong>{nextStep.title}</strong> 단계가 가장 먼저 필요합니다.
                  </p>
                  <Link
                    href={nextStep.href}
                    data-testid="onboarding-next-action"
                    className="mt-4 inline-flex rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                  >
                    {nextStep.actionLabel}
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-3 text-sm leading-6 text-slate-200">
                    기본 온보딩이 모두 완료됐습니다. 이제 결과 대시보드와 운영 설정으로 이동하면 됩니다.
                  </p>
                  <Link
                    href="/dashboard"
                    data-testid="onboarding-next-action"
                    className="mt-4 inline-flex rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                  >
                    대시보드 열기
                  </Link>
                </>
              )}
            </section>

            <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
              <h2 className="text-lg font-semibold text-white">빠른 이동</h2>
              <div className="mt-4 grid gap-3">
                <QuickLink href="/settings?tab=subscription" title="구독 확인" description="요금제와 과금 상태를 확인합니다." />
                <QuickLink href="/settings?tab=api-keys" title="API 키 발급" description="CLI와 Runner 연결에 사용할 키를 생성합니다." />
                <QuickLink href="/scan" title="첫 스캔 실행" description="코드 붙여넣기 또는 파일 업로드로 바로 검사합니다." />
                <QuickLink href="/dashboard" title="결과 확인" description="최근 업로드 결과와 SBOM 링크를 확인합니다." />
                <QuickLink href="/getting-started" title="CLI 가이드" description="로컬/CI 환경에서 업로드하는 방법을 확인합니다." />
              </div>
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
                <p className="font-medium text-white">최근 상태</p>
                <p className="mt-2">{latestActivity}</p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 pt-16 lg:pt-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
        </div>
      }
    >
      <OnboardingPageContent />
    </Suspense>
  )
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{helper}</p>
    </div>
  )
}

function QuickLink({
  href,
  title,
  description,
}: {
  href: string
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 transition-colors hover:border-cyan-500"
    >
      <p className="font-medium text-white">{title}</p>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </Link>
  )
}

function formatDateTime(value?: string | null) {
  if (!value) return '시간 정보가 없습니다.'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString('ko-KR')
}
