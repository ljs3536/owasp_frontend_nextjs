'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  downloadSbomCycloneDx,
  listSboms,
  type SbomIndex,
} from '@/lib/api'
import {
  DocumentTextIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

interface SbomSummary {
  sbom_id: string
  scan_id?: string
  target: string
  ecosystems: string[]
  component_count: number
  vulnerability_count: number
  created_at: string
  spec_version: string
  risk_score?: number
}

function displayTarget(item: SbomIndex): string {
  if (item.project_slug) return item.project_slug
  if (item.scan_id) return `scan:${item.scan_id}`
  if (item.source_kind) return item.source_kind
  return item.sbom_id
}

function toSbomSummary(item: SbomIndex): SbomSummary {
  return {
    sbom_id: item.sbom_id,
    scan_id: item.scan_id || undefined,
    target: displayTarget(item),
    ecosystems: item.ecosystems || [],
    component_count: item.component_count || 0,
    vulnerability_count: item.vulnerability_count || 0,
    created_at: item.created_at,
    spec_version: '1.6',
  }
}

export default function SbomListPage() {
  const router = useRouter()
  const [sboms, setSboms] = useState<SbomSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterEcosystem, setFilterEcosystem] = useState<string>('all')

  useEffect(() => {
    fetchSboms()
  }, [])

  const fetchSboms = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await listSboms({ limit: 100 })
      setSboms(response.items.map(toSbomSummary))
    } catch (error) {
      console.error('Failed to fetch SBOMs:', error)
      setError(error instanceof Error ? error.message : 'SBOM 목록을 불러오지 못했습니다.')
      setSboms([])
    } finally {
      setLoading(false)
    }
  }

  const filteredSboms = sboms.filter(sbom => {
    const matchesSearch = sbom.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sbom.sbom_id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesEcosystem = filterEcosystem === 'all' || sbom.ecosystems.includes(filterEcosystem)
    return matchesSearch && matchesEcosystem
  })

  const ecosystems = [
    'all',
    ...Array.from(new Set(sboms.flatMap((sbom) => sbom.ecosystems))).sort(),
  ]

  const getRiskColor = (score?: number) => {
    if (!score) return 'text-slate-500'
    if (score >= 70) return 'text-red-600'
    if (score >= 40) return 'text-orange-600'
    if (score >= 20) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getRiskLabel = (score?: number) => {
    if (!score) return 'N/A'
    if (score >= 70) return 'HIGH'
    if (score >= 40) return 'MEDIUM'
    if (score >= 20) return 'LOW'
    return 'MINIMAL'
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            SBOM 관리
          </h1>
          <p className="text-slate-600">
            생성된 CycloneDX SBOM 목록을 조회하고 공급망 위협을 확인하세요
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="프로젝트명 또는 SBOM ID 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Ecosystem Filter */}
            <div className="flex items-center gap-2">
              <FunnelIcon className="w-5 h-5 text-slate-400" />
              <select
                value={filterEcosystem}
                onChange={(e) => setFilterEcosystem(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {ecosystems.map(eco => (
                  <option key={eco} value={eco}>
                    {eco === 'all' ? '모든 생태계' : eco.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SBOM List */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredSboms.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-12 text-center">
            <DocumentTextIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              생성된 SBOM이 없습니다
            </h3>
            <p className="text-slate-600 mb-6">
              스캔 시 &quot;SBOM 생성&quot; 옵션을 선택하여 SBOM을 생성하세요
            </p>
            <button
              onClick={() => router.push('/scan')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              스캔 시작하기
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSboms.map((sbom) => (
              <div
                key={sbom.sbom_id}
                className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/sbom/${sbom.sbom_id}`)}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Left: Main Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <DocumentTextIcon className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-slate-900 text-lg mb-1">
                          {sbom.target.split('/').pop() || sbom.target}
                        </h3>
                        <p className="text-sm text-slate-500 mb-2">
                          {sbom.target}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span className="flex items-center gap-1">
                            <ClockIcon className="w-4 h-4" />
                            {new Date(sbom.created_at).toLocaleDateString('ko-KR')}
                          </span>
                          <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">
                            {sbom.sbom_id}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Stats & Actions */}
                  <div className="flex flex-wrap items-center gap-4 md:gap-6">
                    {/* Ecosystems */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">생태계</div>
                      <div className="flex gap-1">
                        {sbom.ecosystems.map(eco => (
                          <span
                            key={eco}
                            className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded"
                          >
                            {eco}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Components */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">컴포넌트</div>
                      <div className="text-2xl font-bold text-slate-900">
                        {sbom.component_count}
                      </div>
                    </div>

                    {/* Vulnerabilities */}
                    <div>
                      <div className="text-xs text-slate-500 mb-1">취약점</div>
                      <div className="flex items-center gap-2">
                        {sbom.vulnerability_count > 0 ? (
                          <>
                            <ExclamationTriangleIcon className="w-5 h-5 text-orange-500" />
                            <span className="text-2xl font-bold text-orange-600">
                              {sbom.vulnerability_count}
                            </span>
                          </>
                        ) : (
                          <>
                            <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                            <span className="text-2xl font-bold text-green-600">0</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Risk Score */}
                    {sbom.risk_score !== undefined && (
                      <div>
                        <div className="text-xs text-slate-500 mb-1">리스크</div>
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${getRiskColor(sbom.risk_score)}`}>
                            {sbom.risk_score}
                          </div>
                          <div className="text-xs font-medium text-slate-500">
                            {getRiskLabel(sbom.risk_score)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Download */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        void downloadSbomCycloneDx(sbom.sbom_id).catch((downloadError) => {
                          setError(downloadError instanceof Error ? downloadError.message : 'CycloneDX 다운로드에 실패했습니다.')
                        })
                      }}
                      className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="CycloneDX 다운로드"
                    >
                      <ArrowDownTrayIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex gap-4">
            <DocumentTextIcon className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">
                SBOM이란?
              </h4>
              <p className="text-sm text-blue-800 mb-3">
                Software Bill of Materials(SBOM)는 소프트웨어 구성요소 목록으로,
                공급망 보안과 라이선스 컴플라이언스를 위한 필수 자산입니다.
              </p>
              <ul className="space-y-1 text-sm text-blue-700">
                <li>• CycloneDX 1.6 국제 표준 준수</li>
                <li>• Component, Dependency, Vulnerability 연계</li>
                <li>• 5가지 공급망 위협 자동 탐지</li>
                <li>• CI/CD 파이프라인 통합 가능</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
