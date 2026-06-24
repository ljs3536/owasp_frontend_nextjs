'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, type ReactNode, useEffect, useMemo, useState } from 'react'
import {
  type AgentPolicy,
  type AgentScanIndex,
  type AgentScanStats,
  type AgentTeamRecord,
  API_URL,
  downloadAuthenticatedFile,
  downloadSbomCycloneDx,
  getAgentPolicy,
  getAgentScans,
  getAgentScanStats,
  listAgentTeams,
  openAuthenticatedDocument,
} from '@/lib/api'

type SourceKind = 'all' | 'local_agent' | 'gitlab_runner'

const EMPTY_STATS: AgentScanStats = {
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

async function retryDashboardRequest<T>(operation: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      if (attempt === attempts) {
        break
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 250))
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error('대시보드 데이터를 불러오지 못했습니다.')
}

function DashboardPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [projectSlug, setProjectSlug] = useState(searchParams.get('project_slug') || '')
  const [branch, setBranch] = useState(searchParams.get('branch') || '')
  const [sourceKind, setSourceKind] = useState<SourceKind>(
    (searchParams.get('source_kind') as SourceKind | null) || 'all'
  )
  const [teamId, setTeamId] = useState(searchParams.get('team_id') || '')
  const [stats, setStats] = useState<AgentScanStats>(EMPTY_STATS)
  const [policy, setPolicy] = useState<AgentPolicy | null>(null)
  const [teams, setTeams] = useState<AgentTeamRecord[]>([])
  const [scans, setScans] = useState<AgentScanIndex[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleOpenReport = async (endpoint: string) => {
    try {
      await openAuthenticatedDocument(endpoint)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'HTML 리포트를 열지 못했습니다.')
    }
  }

  const handleDownloadJson = async (endpoint: string, filename: string) => {
    try {
      await downloadAuthenticatedFile(endpoint, filename)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '요약 JSON을 내려받지 못했습니다.')
    }
  }

  const handleDownloadSbom = async (sbomId: string, scanId: string) => {
    try {
      await downloadSbomCycloneDx(sbomId, `sbom-${sbomId || scanId}.cdx.json`)
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'CycloneDX SBOM을 내려받지 못했습니다.'
      )
    }
  }

  const teamNameById = useMemo(
    () =>
      Object.fromEntries(teams.map((team) => [team.team_id, team.name])) as Record<string, string>,
    [teams]
  )

  useEffect(() => {
    let active = true
    async function loadStaticData() {
      try {
        const [policyResponse, teamsResponse] = await retryDashboardRequest(() =>
          Promise.all([getAgentPolicy(), listAgentTeams()])
        )
        if (!active) return
        setPolicy(policyResponse)
        setTeams(teamsResponse.items)
      } catch (loadError) {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : '대시보드 기본 정보를 불러오지 못했습니다.'
        )
      }
    }
    void loadStaticData()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setProjectSlug(searchParams.get('project_slug') || '')
    setBranch(searchParams.get('branch') || '')
    setSourceKind((searchParams.get('source_kind') as SourceKind | null) || 'all')
    setTeamId(searchParams.get('team_id') || '')
  }, [searchParams])

  useEffect(() => {
    const params = new URLSearchParams()
    if (projectSlug) params.set('project_slug', projectSlug)
    if (branch) params.set('branch', branch)
    if (teamId) params.set('team_id', teamId)
    if (sourceKind !== 'all') params.set('source_kind', sourceKind)
    const next = params.toString() ? `/dashboard?${params.toString()}` : '/dashboard'
    const current = searchParams.toString() ? `/dashboard?${searchParams.toString()}` : '/dashboard'
    if (next !== current) {
      router.replace(next, { scroll: false })
    }
  }, [branch, projectSlug, router, searchParams, sourceKind, teamId])

  useEffect(() => {
    let active = true
    async function loadDashboardData() {
      const filters = {
        projectSlug: projectSlug || undefined,
        teamId: teamId || undefined,
        branch: branch || undefined,
        sourceKind: sourceKind === 'all' ? undefined : sourceKind,
      }
      if (isLoading) {
        setError(null)
      } else {
        setIsRefreshing(true)
      }
      try {
        const [statsResponse, scansResponse] = await retryDashboardRequest(() =>
          Promise.all([getAgentScanStats(filters), getAgentScans({ ...filters, limit: 50 })])
        )
        if (!active) return
        setStats(statsResponse)
        setScans(scansResponse.items)
        setError(null)
      } catch (loadError) {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : '대시보드 데이터를 불러오지 못했습니다.'
        )
      } finally {
        if (active) {
          setIsLoading(false)
          setIsRefreshing(false)
        }
      }
    }
    void loadDashboardData()
    return () => {
      active = false
    }
  }, [branch, isLoading, projectSlug, sourceKind, teamId])

  const latestScans = scans.slice(0, 10)
  const metadataOnlyRatio =
    scans.length > 0
      ? Math.round(
          (scans.filter((scan) => scan.result_policy === 'metadata-only').length / scans.length) *
            100
        )
      : 0
  const docsUrl = `${API_URL || ''}/docs`

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20">
        <main className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
          <div className="flex items-center gap-3 text-slate-600">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-600 border-t-transparent" />
            대시보드 데이터를 불러오는 중입니다.
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20" data-testid="dashboard-page">
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-700">
                Agent Dashboard
              </p>
              {isRefreshing && (
                <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700">
                  필터를 다시 적용하고 있습니다
                </span>
              )}
            </div>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">
              코드 반출 없는 운영 대시보드
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              로컬 CLI 또는 GitLab Runner가 업로드한 스캔 메타데이터를 테넌트 범위에서
              확인합니다. 팀이 지정된 스캔은 해당 팀 관리자와 멤버에게만 노출됩니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/onboarding"
              data-testid="dashboard-onboarding-link"
              className="rounded-lg border border-cyan-300 bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-700 transition-colors hover:border-cyan-400 hover:text-cyan-900"
            >
              온보딩 체크리스트
            </Link>
            <Link
              href="/settings"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
            >
              운영 설정
            </Link>
            <Link
              href="/scan"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
            >
              스캔 페이지
            </Link>
            <a
              href={docsUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
            >
              API 문서 보기
            </a>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="총 업로드 스캔" value={String(stats.total_scans)} accent="text-slate-900" />
          <StatCard label="누적 취약점 수" value={String(stats.total_issues)} accent="text-red-600" />
          <StatCard label="프로젝트 수" value={String(stats.project_count)} accent="text-cyan-700" />
          <StatCard
            label="Metadata-only 비율"
            value={`${metadataOnlyRatio}%`}
            accent="text-emerald-700"
          />
        </div>

        <div className="mb-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">최근 스캔</h2>
                <p className="text-sm text-slate-500">
                  프로젝트, 브랜치, 팀, 수집 경로 기준으로 최근 업로드 이력을 확인합니다.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                최근 50건 기준
              </span>
            </div>

            <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <input
                data-testid="dashboard-project-filter"
                value={projectSlug}
                onChange={(event) => setProjectSlug(event.target.value)}
                placeholder="프로젝트 slug"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
              <input
                data-testid="dashboard-branch-filter"
                value={branch}
                onChange={(event) => setBranch(event.target.value)}
                placeholder="브랜치"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
              <select
                data-testid="dashboard-team-filter"
                value={teamId}
                onChange={(event) => setTeamId(event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">모든 팀</option>
                {teams.map((team) => (
                  <option key={team.team_id} value={team.team_id}>
                    {team.name}
                  </option>
                ))}
              </select>
              <select
                data-testid="dashboard-source-filter"
                value={sourceKind}
                onChange={(event) => setSourceKind(event.target.value as SourceKind)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              >
                <option value="all">모든 소스</option>
                <option value="local_agent">로컬 에이전트</option>
                <option value="gitlab_runner">GitLab Runner</option>
              </select>
            </div>
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                data-testid="dashboard-reset-filters"
                onClick={() => {
                  setProjectSlug('')
                  setBranch('')
                  setTeamId('')
                  setSourceKind('all')
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
              >
                필터 초기화
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              {latestScans.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    현재 조건에 맞는 스캔 이력이 없습니다.
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    첫 스캔을 실행하거나 필터를 비워 전체 이력을 다시 확인해 보세요.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/scan"
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
                    >
                      스캔 시작
                    </Link>
                    <Link
                      href="/onboarding"
                      className="rounded-lg border border-cyan-300 bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-700 transition-colors hover:border-cyan-400 hover:text-cyan-900"
                    >
                      온보딩 보기
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {latestScans.map((scan) => (
                    <div
                      key={scan.scan_id}
                      data-testid={`dashboard-scan-${scan.scan_id}`}
                      className="grid gap-3 px-4 py-4 md:grid-cols-[2.3fr_1fr_1fr_auto] md:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-900">
                            {scan.project_slug || 'project-unknown'}
                          </p>
                          {scan.team_id && (
                            <Badge tone="success">
                              <span data-testid={`dashboard-team-badge-${scan.scan_id}`}>
                                팀 {teamNameById[scan.team_id] || scan.team_id}
                              </span>
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {scan.branch || 'branch-unknown'} / {scan.agent_name || 'agent'} /{' '}
                          {formatDateTime(scan.created_at)}
                        </p>
                      </div>
                      <div>
                        <Badge>{formatSourceKind(scan.source_kind)}</Badge>
                      </div>
                      <div>
                        <Badge tone={scan.result_policy === 'metadata-only' ? 'success' : 'warning'}>
                          {scan.result_policy}
                        </Badge>
                      </div>
                      <div className="flex gap-2 md:justify-end">
                        {scan.sbom_id && (
                          <Link
                            href={`/sbom/${scan.sbom_id}`}
                            data-testid={`dashboard-sbom-dashboard-link-${scan.scan_id}`}
                            className="rounded-lg border border-cyan-300 px-3 py-2 text-xs font-medium text-cyan-700 transition-colors hover:border-cyan-400 hover:text-cyan-900"
                          >
                            SBOM 대시보드
                          </Link>
                        )}
                        {scan.sbom_id && scan.sbom_cyclonedx_json && (
                          <button
                            type="button"
                            onClick={() => void handleDownloadSbom(scan.sbom_id!, scan.scan_id)}
                            data-testid={`dashboard-sbom-link-${scan.scan_id}`}
                            className="rounded-lg border border-emerald-300 px-3 py-2 text-xs font-medium text-emerald-700 transition-colors hover:border-emerald-400 hover:text-emerald-900"
                          >
                            CycloneDX
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void handleDownloadJson(
                              scan.report_summary,
                              `scan-summary-${scan.scan_id}.json`
                            )
                          }
                          data-testid={`dashboard-summary-link-${scan.scan_id}`}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
                        >
                          요약 JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleOpenReport(scan.report_html)}
                          data-testid={`dashboard-report-link-${scan.scan_id}`}
                          className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700"
                        >
                          HTML 리포트
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">현재 정책</h2>
              {policy ? (
                <dl className="mt-4 space-y-3 text-sm text-slate-600">
                  <PolicyRow label="테넌트 ID" value={policy.tenant_id} />
                  <PolicyRow label="기본 프로필" value={policy.default_profile} />
                  <PolicyRow label="결과 정책" value={policy.result_policy} />
                  <PolicyRow label="경로 해시" value={policy.hash_paths ? '사용' : '미사용'} />
                  <PolicyRow
                    label="코드 스니펫 포함"
                    value={policy.include_snippets ? '허용' : '제외'}
                  />
                  <PolicyRow label="실패 기준" value={policy.fail_on_severity} />
                  <PolicyRow
                    label="최대 결과 수"
                    value={String(policy.max_findings_per_scan)}
                  />
                </dl>
              ) : (
                <p className="mt-4 text-sm text-slate-500">정책 정보를 불러오지 못했습니다.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">심각도 분포</h2>
              <div className="mt-4 space-y-3">
                {Object.entries(stats.severity_totals).map(([severity, count]) => (
                  <div key={severity} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">{severity}</span>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                ))}
              </div>
              {Object.keys(stats.category_totals).length > 0 && (
                <div className="mt-6 border-t border-slate-200 pt-4">
                  <p className="text-sm font-medium text-slate-900">분석 카테고리</p>
                  <div className="mt-3 space-y-2">
                    {Object.entries(stats.category_totals)
                      .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
                      .map(([category, count]) => (
                        <div key={category} className="flex items-center justify-between text-sm">
                          <span className="text-slate-600">{formatAnalyzerCategory(category)}</span>
                          <span className="font-semibold text-slate-900">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {Object.keys(stats.type_totals).length > 0 && (
                <div className="mt-6 border-t border-slate-200 pt-4">
                  <p className="text-sm font-medium text-slate-900">주요 탐지 유형</p>
                  <div className="mt-3 space-y-2">
                    {Object.entries(stats.type_totals)
                      .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
                      .slice(0, 8)
                      .map(([findingType, count]) => (
                        <div key={findingType} className="flex items-center justify-between text-sm">
                          <span className="text-slate-600">{formatFindingType(findingType)}</span>
                          <span className="font-semibold text-slate-900">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {Object.keys(stats.source_breakdown).length > 0 && (
                <div className="mt-6 border-t border-slate-200 pt-4">
                  <p className="text-sm font-medium text-slate-900">소스별 집계</p>
                  <div className="mt-3 space-y-2">
                    {Object.entries(stats.source_breakdown).map(([source, count]) => (
                      <div key={source} className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">{formatSourceKind(source)}</span>
                        <span className="font-semibold text-slate-900">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
              <h2 className="text-lg font-semibold">로컬 CLI 빠른 시작</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                소스 코드를 서버로 직접 보내지 않고 분석하려면 고객 환경에서 CLI를 실행한 뒤,
                결과 메타데이터만 업로드하면 됩니다.
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-black/30 p-4 text-xs leading-6 text-cyan-200">
                <code>{`pip install "securityscanner[server]"\npython -m unified_analyzers.cli scan . \\\n  --profile ci \\\n  --upload-results \\\n  --server-url ${API_URL || 'https://scanner.example.com'} \\\n  --api-key YOUR_AGENT_KEY \\\n  --project-slug team/repo \\\n  --source-kind local_agent`}</code>
              </pre>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20">
          <main className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-600 border-t-transparent" />
          </main>
        </div>
      }
    >
      <DashboardPageContent />
    </Suspense>
  )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-3 text-3xl font-semibold ${accent}`}>{value}</p>
    </div>
  )
}

function PolicyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  )
}

function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'warning'
}) {
  const classes =
    tone === 'success'
      ? 'bg-emerald-100 text-emerald-700'
      : tone === 'warning'
        ? 'bg-amber-100 text-amber-700'
        : 'bg-slate-100 text-slate-700'
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${classes}`}>{children}</span>
}

function formatDateTime(value?: string | null) {
  if (!value) return '시간 정보 없음'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString('ko-KR')
}

function formatSourceKind(value?: string | null) {
  if (value === 'gitlab_runner') return 'GitLab Runner'
  if (value === 'local_agent') return '로컬 에이전트'
  if (!value) return '소스 정보 없음'
  return value
}

function formatAnalyzerCategory(value?: string | null) {
  const normalized = String(value || '').trim().toLowerCase()
  if (normalized === 'cmd_injection') return 'Command Injection'
  if (normalized === 'sqli') return 'SQL Injection'
  if (normalized === 'xss') return 'Cross-Site Scripting'
  if (normalized === 'path_traversal') return 'Path Traversal'
  if (normalized === 'ssrf') return 'SSRF'
  if (normalized === 'hardcoded_secrets') return 'Hardcoded Secrets'
  if (!normalized) return 'Unknown'
  return value || 'Unknown'
}

function formatFindingType(value?: string | null) {
  const normalized = String(value || '').trim()
  if (normalized === 'Argument Injection') return 'Command Injection (Argument)'
  if (!normalized) return 'Unknown'
  return normalized
}
