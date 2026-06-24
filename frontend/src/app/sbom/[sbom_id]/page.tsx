'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import {
  downloadSbomCycloneDx,
  getSbom,
  getSbomSummary,
  getSbomThreats,
  type SbomSummary,
  type SbomThreatFinding,
  type SbomThreatResponse,
} from '@/lib/api'

type CycloneDxLicense = {
  license?: {
    id?: string
    name?: string
  }
}

type CycloneDxProperty = {
  name: string
  value: string
}

type CycloneDxComponent = {
  'bom-ref'?: string
  type?: string
  name?: string
  version?: string
  purl?: string
  scope?: string
  group?: string
  licenses?: CycloneDxLicense[]
  properties?: CycloneDxProperty[]
}

type CycloneDxDependency = {
  ref?: string
  dependsOn?: string[]
}

type CycloneDxVulnerability = {
  id?: string
  description?: string
  affects?: Array<{ ref?: string }>
  ratings?: Array<{ severity?: string; score?: number | string }>
}

type CycloneDxDocument = {
  serialNumber?: string
  metadata?: Record<string, unknown>
  components?: CycloneDxComponent[]
  dependencies?: CycloneDxDependency[]
  vulnerabilities?: CycloneDxVulnerability[]
}

const SEVERITY_BADGE: Record<string, string> = {
  CRITICAL: 'bg-red-600 text-white',
  HIGH: 'bg-orange-500 text-white',
  MEDIUM: 'bg-amber-400 text-slate-950',
  LOW: 'bg-sky-500 text-white',
  INFO: 'bg-slate-500 text-white',
}

function asDocument(payload: Record<string, unknown>): CycloneDxDocument {
  return {
    serialNumber: typeof payload.serialNumber === 'string' ? payload.serialNumber : undefined,
    metadata: typeof payload.metadata === 'object' && payload.metadata ? (payload.metadata as Record<string, unknown>) : {},
    components: Array.isArray(payload.components) ? (payload.components as CycloneDxComponent[]) : [],
    dependencies: Array.isArray(payload.dependencies) ? (payload.dependencies as CycloneDxDependency[]) : [],
    vulnerabilities: Array.isArray(payload.vulnerabilities) ? (payload.vulnerabilities as CycloneDxVulnerability[]) : [],
  }
}

function extractLicenseText(component: CycloneDxComponent): string {
  const licenses = component.licenses || []
  const values = licenses
    .map((entry) => entry.license?.id || entry.license?.name)
    .filter(Boolean) as string[]
  return values.join(', ') || '미확인'
}

function vulnSeverity(vulnerability: CycloneDxVulnerability): string {
  const ratings = vulnerability.ratings || []
  let best = 'LOW'
  for (const rating of ratings) {
    const severity = String(rating.severity || '').toUpperCase()
    const score = Number(rating.score)
    if (severity === 'CRITICAL' || score >= 9) return 'CRITICAL'
    if (severity === 'HIGH' || score >= 7) best = best === 'CRITICAL' ? best : 'HIGH'
    else if (severity === 'MEDIUM' || score >= 4) best = best === 'HIGH' || best === 'CRITICAL' ? best : 'MEDIUM'
  }
  return best
}

function sortThreats(findings: SbomThreatFinding[]): SbomThreatFinding[] {
  const rank = { CRITICAL: 5, HIGH: 4, MEDIUM: 3, LOW: 2, INFO: 1 }
  return [...findings].sort((left, right) => {
    const leftRank = rank[left.severity] || 0
    const rightRank = rank[right.severity] || 0
    if (leftRank !== rightRank) return rightRank - leftRank
    return left.component_name.localeCompare(right.component_name)
  })
}

export default function SbomDetailPage() {
  const params = useParams<{ sbom_id: string }>()
  const sbomId = params?.sbom_id || ''
  const [summary, setSummary] = useState<SbomSummary | null>(null)
  const [threats, setThreats] = useState<SbomThreatResponse | null>(null)
  const [document, setDocument] = useState<CycloneDxDocument | null>(null)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadSbom() {
      setIsLoading(true)
      setError(null)
      try {
        const [nextSummary, nextThreats, nextDocument] = await Promise.all([
          getSbomSummary(sbomId),
          getSbomThreats(sbomId),
          getSbom(sbomId),
        ])
        if (!active) return
        setSummary(nextSummary)
        setThreats(nextThreats)
        setDocument(asDocument(nextDocument))
      } catch (loadError) {
        if (!active) return
        setError(loadError instanceof Error ? loadError.message : 'SBOM 정보를 불러오지 못했습니다.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    if (sbomId) {
      void loadSbom()
    }
    return () => {
      active = false
    }
  }, [sbomId])

  const components = useMemo(() => document?.components || [], [document])
  const filteredComponents = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return components
    return components.filter((component) => {
      const haystack = [
        component.name,
        component.version,
        component.purl,
        component.scope,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [components, search])

  const dependencies = document?.dependencies || []
  const vulnerabilities = document?.vulnerabilities || []
  const sortedFindings = useMemo(() => sortThreats(threats?.findings || []), [threats])
  const dependencyPreview = dependencies.slice(0, 12)
  const vulnerabilityPreview = vulnerabilities.slice(0, 12)
  const componentPreview = filteredComponents.slice(0, 25)

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#e0f2fe,_#f8fafc_45%,_#e2e8f0_100%)] px-4 pt-16 lg:pt-20 pb-20">
        <div className="mx-auto max-w-6xl rounded-3xl border border-white/70 bg-white/80 p-10 shadow-xl backdrop-blur">
          <div className="flex items-center gap-3 text-slate-700">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-600 border-t-transparent" />
            SBOM 대시보드를 불러오는 중입니다.
          </div>
        </div>
      </main>
    )
  }

  if (error || !summary || !document || !threats) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 pt-16 lg:pt-20 pb-20 text-white">
        <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-slate-900 p-10 shadow-2xl">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">SBOM Dashboard</p>
          <h1 className="mt-3 text-3xl font-semibold">SBOM 정보를 불러오지 못했습니다.</h1>
          <p className="mt-4 text-sm text-slate-300">{error || '알 수 없는 오류'}</p>
          <div className="mt-8 flex gap-3">
            <Link
              href="/scan"
              className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-400"
            >
              스캔으로 돌아가기
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-white transition hover:border-white/40"
            >
              대시보드 보기
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#082f49_0%,_#0f172a_18%,_#f8fafc_18%,_#f8fafc_100%)] px-4 pt-16 lg:pt-20 pb-10">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[28px] border border-cyan-300/20 bg-slate-950 px-8 py-8 text-white shadow-2xl shadow-cyan-950/30">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">SBOM Dashboard</p>
              <h1 className="mt-3 text-4xl font-semibold">CycloneDX 공급망 가시성 대시보드</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                컴포넌트, 의존성 그래프, 취약점 연계, 위협 탐지 PoC 결과를 하나의 문서 기준으로 확인합니다.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1">
                  SBOM ID {summary.sbom_id}
                </span>
                <span className="rounded-full border border-white/15 px-3 py-1">
                  Ecosystems {summary.ecosystems.join(', ') || 'unknown'}
                </span>
                <span className="rounded-full border border-white/15 px-3 py-1">
                  Spec {summary.spec_version || '1.6'}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/scan"
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-white/40"
              >
                스캔
              </Link>
              <Link
                href="/dashboard"
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-white/40"
              >
                운영 대시보드
              </Link>
              <button
                type="button"
                onClick={() => {
                  void downloadSbomCycloneDx(sbomId).catch((downloadError) => {
                    setError(
                      downloadError instanceof Error
                        ? downloadError.message
                        : 'SBOM 다운로드에 실패했습니다'
                    )
                  })
                }}
                className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                CycloneDX 다운로드
              </button>
            </div>
          </div>
        </section>

        <section className="-mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="컴포넌트" value={summary.component_count} accent="text-slate-950" />
          <MetricCard label="의존성 Edge" value={summary.dependency_edges || 0} accent="text-cyan-700" />
          <MetricCard label="라이선스" value={summary.license_count || 0} accent="text-emerald-700" />
          <MetricCard label="취약점" value={summary.vulnerability_count} accent="text-rose-700" />
          <MetricCard label="위협 점수" value={threats.summary.risk_score} accent="text-fuchsia-700" />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Threat Detection PoC</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">공급망 위협 탐지 요약</h2>
              </div>
              <div className="rounded-2xl bg-slate-950 px-4 py-3 text-center text-white">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Risk Score</p>
                <p className="text-2xl font-semibold">{threats.summary.risk_score}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {Object.entries(threats.summary.severity_totals).map(([severity, count]) => (
                <span
                  key={severity}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${SEVERITY_BADGE[severity] || 'bg-slate-400 text-slate-950'}`}
                >
                  {severity} {count}
                </span>
              ))}
            </div>

            {threats.summary.highlights.length > 0 && (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {threats.summary.highlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm text-cyan-950"
                  >
                    {highlight}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 space-y-3">
              {sortedFindings.length === 0 ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                  현재 PoC 규칙에서 추가 위협 신호가 탐지되지 않았습니다.
                </div>
              ) : (
                sortedFindings.slice(0, 8).map((finding) => (
                  <div
                    key={finding.id}
                    className="rounded-2xl border border-slate-200 px-4 py-4 transition hover:border-slate-300"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${SEVERITY_BADGE[finding.severity]}`}>
                            {finding.severity}
                          </span>
                          <p className="text-sm font-semibold text-slate-950">{finding.component_name}</p>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                            {finding.type}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-700">{finding.message}</p>
                        {finding.recommendation && (
                          <p className="mt-2 text-xs text-slate-500">권장 조치: {finding.recommendation}</p>
                        )}
                      </div>
                      <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-600">
                        {finding.ecosystem}
                        {finding.component_version ? ` @ ${finding.component_version}` : ''}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Coverage</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">구성 현황</h2>
            <div className="mt-6 space-y-5">
              <InfoRow label="Serial Number" value={document.serialNumber || 'unknown'} />
              <InfoRow label="생성 생태계" value={summary.ecosystems.join(', ') || 'unknown'} />
              <InfoRow label="취약 컴포넌트" value={String(threats.summary.vulnerable_components.length)} />
              <InfoRow label="탐지 카테고리" value={String(Object.keys(threats.summary.category_totals).length)} />
              <InfoRow label="대상 경로" value={String((document.metadata?.properties as unknown[] | undefined)?.length || 0) + ' metadata entries'} />
            </div>

            <div className="mt-6 rounded-2xl bg-slate-950 px-5 py-5 text-white">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">핵심 시사점</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-200">
                <li>직접 의존성 고정 여부와 lockfile 품질을 같이 확인해야 합니다.</li>
                <li>공개 레지스트리 사용 시 내부 패키지 네이밍 정책을 분리해야 합니다.</li>
                <li>SBOM은 취약점 목록보다 공급망 운영 기준선을 만드는 용도로 활용해야 합니다.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Components</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">컴포넌트 인벤토리</h2>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="name, version, purl 검색"
              className="w-full rounded-2xl border border-slate-300 px-4 py-2 text-sm text-slate-950 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 lg:max-w-sm"
            />
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
            <div className="grid grid-cols-[2fr_1fr_1.2fr_1.4fr] gap-3 bg-slate-950 px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
              <span>Component</span>
              <span>Scope</span>
              <span>License</span>
              <span>PURL</span>
            </div>
            <div className="divide-y divide-slate-200">
              {componentPreview.map((component) => (
                <div
                  key={component['bom-ref'] || `${component.name}:${component.version}`}
                  className="grid grid-cols-[2fr_1fr_1.2fr_1.4fr] gap-3 px-4 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-950">
                      {component.name || 'unknown'}
                      {component.version ? ` @ ${component.version}` : ''}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{component.type || 'library'}</p>
                  </div>
                  <p className="text-slate-600">{component.scope || 'required'}</p>
                  <p className="text-slate-600">{extractLicenseText(component)}</p>
                  <p className="truncate text-xs text-cyan-700">{component.purl || '-'}</p>
                </div>
              ))}
            </div>
          </div>

          {filteredComponents.length > componentPreview.length && (
            <p className="mt-3 text-xs text-slate-500">
              표시 제한: {componentPreview.length} / {filteredComponents.length} components
            </p>
          )}
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-2">
          <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Dependencies</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">의존성 관계</h2>
            <div className="mt-5 space-y-3">
              {dependencyPreview.length === 0 ? (
                <p className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
                  표시할 dependency edge가 없습니다.
                </p>
              ) : (
                dependencyPreview.map((dependency) => (
                  <div key={dependency.ref} className="rounded-2xl border border-slate-200 px-4 py-4">
                    <p className="text-sm font-semibold text-slate-950">{dependency.ref}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      depends on {(dependency.dependsOn || []).length > 0 ? dependency.dependsOn?.join(', ') : 'direct only'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Vulnerabilities</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">취약점 연계</h2>
            <div className="mt-5 space-y-3">
              {vulnerabilityPreview.length === 0 ? (
                <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                  현재 연결된 취약점 정보가 없습니다.
                </p>
              ) : (
                vulnerabilityPreview.map((vulnerability) => {
                  const severity = vulnSeverity(vulnerability)
                  return (
                    <div key={vulnerability.id} className="rounded-2xl border border-slate-200 px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${SEVERITY_BADGE[severity]}`}>
                          {severity}
                        </span>
                        <p className="text-sm font-semibold text-slate-950">{vulnerability.id || 'unknown'}</p>
                      </div>
                      <p className="mt-2 text-sm text-slate-700">
                        {vulnerability.description || '설명 정보가 없습니다.'}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        affects {(vulnerability.affects || []).map((item) => item.ref).filter(Boolean).join(', ') || 'unknown'}
                      </p>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent: string
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white px-5 py-5 shadow-sm">
      <p className="text-sm uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className={`mt-3 text-4xl font-semibold ${accent}`}>{value}</p>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 text-sm last:border-b-0 last:pb-0">
      <span className="text-slate-500">{label}</span>
      <span className="max-w-[60%] text-right font-medium text-slate-900">{value}</span>
    </div>
  )
}
