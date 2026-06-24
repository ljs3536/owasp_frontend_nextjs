'use client'

import type { ReactNode } from 'react'
import { useCallback, useDeferredValue, useEffect, useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { Bot, Copy, RefreshCw, ThumbsDown, ThumbsUp, Wand2 } from 'lucide-react'
import { downloadAuthenticatedFile, downloadSbomCycloneDx, openAuthenticatedDocument } from '@/lib/api'
import { scanCode as demoScanCode, SAMPLE_VULNERABLE_CODE, DemoScanResult } from '@/lib/demoScanner'

// Demo mode flag - set to true when backend is not available
const IS_DEMO_MODE = false
const LLM_ADVISORY_PREF_KEY = 'securityscanner.llmAdvisoryOptIn'

type ScanMode = 'path' | 'upload' | 'paste'
type ScanProfile = 'security_core' | 'security_extended' | 'full' | 'quality' | 'ci'

interface ScanHistoryItem {
  scan_id: string
  timestamp: string
  target: string
  issues_count: number
  files_scanned: number
  scan_mode?: ScanMode
  profile?: ScanProfile
  available?: boolean
  analysis_scope?: AnalysisScope
  project_context_applied?: boolean
  project_context_reason?: string | null
  project_context_root?: string | null
}

type HistorySort = 'latest' | 'issues_desc' | 'target_asc'
type HistoryIssueFilter = 'all' | 'with_issues' | 'clean_only'
type AnalysisScope = 'snippet' | 'project'
type HistoryProfileFilter = 'all' | ScanProfile

const SCAN_PROFILE_OPTIONS: Array<{
  value: ScanProfile
  label: string
  description: string
}> = [
  { value: 'security_core', label: '보안 코어', description: '핵심 보안 취약점만 빠르게 탐지합니다.' },
  { value: 'security_extended', label: '보안 확장', description: '기본 권장값입니다. 보안 중심에 확장 룰을 포함합니다.' },
  { value: 'full', label: '전체', description: '보안과 품질/정책 분석기를 함께 실행합니다.' },
  { value: 'quality', label: '품질/정책', description: '보안 취약점보다 규칙 준수와 품질 점검에 집중합니다.' },
  { value: 'ci', label: 'CI', description: '자동화 파이프라인용 보수적 프로필입니다.' },
]

interface ScanHistoryGroup {
  key: string
  label: string
  items: ScanHistoryItem[]
  totalIssues: number
  latestTimestamp: string
}

interface ScanResult {
  scan_id: string
  status: string
  timestamp: string
  duration_ms: number
  files_scanned: number
  issues_count: number
  issues: Issue[]
  summary: Record<string, number>
  analyzers_used: string[]
  target?: string
  profile?: ScanProfile
  is_trial?: boolean
  sbom_id?: string | null
  sbom_cyclonedx_json?: string | null
  sbom_summary?: {
    ecosystems: string[]
    component_count: number
    vulnerability_count: number
  } | null
  sbom_status?: 'generated' | 'skipped' | 'failed' | null
  sbom_error?: string | null
  llm_fp_advisory?: LLMFPAdvisorySummary | null
  analysis_scope?: AnalysisScope
  project_context_applied?: boolean
  project_context_reason?: string | null
  project_context_root?: string | null
}

interface Issue {
  id: string
  type: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
  confidence: number
  file: string
  line: number
  column: number
  message: string
  rule_id?: string
  cwe?: string
  owasp?: string
  code_snippet?: string
  language?: string
  analyzer: string
  llm_fp_advisory?: LLMFPAdvisory | null
}

type LLMAdvisoryTask = 'explain' | 'fix'
type AdvisorySource = 'ai_generated' | 'static_template'

interface LLMFPAdvisory {
  likely_fp: boolean
  confidence: number
  fp_probability?: number
  fp_likelihood?: 'low' | 'medium' | 'high' | 'unknown'
  rationale_ko: string
  model: string
  provider?: string
  baseline_ref: string
  advisory_source: AdvisorySource
  llm_used: boolean
  cached?: boolean
  status?: string
  fallback_reason?: string | null
  elapsed_ms?: number | null
}

interface LLMFPAdvisorySummary {
  requested: boolean
  status: string
  model?: string
  baseline_ref?: string
  advisory_only?: boolean
  scored_issues?: number
  attached_issues?: number
  likely_fp_count?: number
  reason?: string | null
}

interface LLMAdvisoryResponse {
  content: string
  provider: string
  model: string
  tokens_used: number
  llm_used: boolean
  cached: boolean
  advisory_source: AdvisorySource
  fallback_reason?: string | null
  elapsed_ms?: number | null
  local_only?: boolean
  metadata?: Record<string, unknown>
}

const LLM_MARKDOWN_ALLOWED_TAGS = [
  'p', 'h1', 'h2', 'h3', 'ul', 'ol', 'li',
  'strong', 'em', 'code', 'pre', 'a', 'br', 'blockquote',
]

const LLM_MARKDOWN_ALLOWED_ATTR = ['href', 'class']

function renderLLMMarkdown(text: string): string {
  const html = marked.parse(text || '', { async: false, gfm: true, breaks: true }) as string
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: LLM_MARKDOWN_ALLOWED_TAGS,
    ALLOWED_ATTR: LLM_MARKDOWN_ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: /^https?:/i,
  })
}

function hasKorean(text: string): boolean {
  return /[가-힣]/.test(text || '')
}

// Use same-origin by default so browser requests go through Next.js rewrites.
const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''
const STANDARD_FRONTEND_PORT = '5000'
const STANDARD_BACKEND_PORT = '8010'

function getUploadApiBase(): string {
  if (API_BASE) {
    return API_BASE
  }
  if (typeof window === 'undefined' || window.location.port !== STANDARD_FRONTEND_PORT) {
    return ''
  }

  const backendUrl = new URL(window.location.href)
  backendUrl.port = STANDARD_BACKEND_PORT
  backendUrl.pathname = ''
  backendUrl.search = ''
  backendUrl.hash = ''
  return backendUrl.origin
}

async function readResponseErrorMessage(response: Response, fallback: string): Promise<string> {
  const text = await response.text().catch(() => '')
  const trimmedText = text.trim()
  if (!trimmedText) {
    return fallback
  }

  const contentType = response.headers.get('content-type') || ''
  const shouldParseJson =
    contentType.includes('json') ||
    trimmedText.startsWith('{') ||
    trimmedText.startsWith('[')

  if (shouldParseJson) {
    try {
      const payload = JSON.parse(trimmedText) as Record<string, unknown>
      const detail = payload.detail
      const message = payload.message
      const error = payload.error
      if (typeof detail === 'string' && detail.trim()) {
        return detail
      }
      if (typeof message === 'string' && message.trim()) {
        return message
      }
      if (typeof error === 'string' && error.trim()) {
        return error
      }
    } catch {
      return trimmedText
    }
  }

  return trimmedText
}

function buildScanInputSignature(
  mode: ScanMode,
  {
    profile = 'security_extended',
    targetPath = '',
    pastedCode = '',
    selectedLanguage = '',
    uploadedFiles = [],
    includeProjectContext = false,
    projectContextPath = '',
    enableLlmAdvisory = false,
  }: {
    profile?: ScanProfile
    targetPath?: string
    pastedCode?: string
    selectedLanguage?: string
    uploadedFiles?: File[]
    includeProjectContext?: boolean
    projectContextPath?: string
    enableLlmAdvisory?: boolean
  }
): string {
  if (mode === 'path') {
    return `path:${profile}:${enableLlmAdvisory}:${targetPath.trim()}`
  }
  if (mode === 'paste') {
    return `paste:${profile}:${selectedLanguage}:${includeProjectContext}:${enableLlmAdvisory}:${projectContextPath.trim()}:${pastedCode}`
  }
  const fileSignature = uploadedFiles
    .map((file) => `${file.name}:${file.size}:${file.lastModified}`)
    .sort()
    .join('|')
  return `upload:${profile}:${includeProjectContext}:${enableLlmAdvisory}:${projectContextPath.trim()}:${fileSignature}`
}

function buildIssueReactKey(issue: Issue, index: number): string {
  const parts = [
    issue.id,
    issue.type,
    issue.file,
    String(issue.line || 0),
    String(issue.column || 0),
    String(index),
  ].filter(Boolean)
  return parts.join(':')
}

function getScanModeLabel(mode?: ScanMode): string {
  switch (mode) {
    case 'path':
      return '경로 스캔'
    case 'upload':
      return '파일 업로드'
    case 'paste':
      return '코드 붙여넣기'
    default:
      return '저장된 결과'
  }
}

function getAnalysisScopeLabel(scope?: AnalysisScope): string {
  switch (scope) {
    case 'project':
      return '프로젝트 맥락'
    case 'snippet':
      return '파일 단위'
    default:
      return '분석 범위 미확인'
  }
}

function getScanProfileLabel(profile?: ScanProfile): string {
  return SCAN_PROFILE_OPTIONS.find((option) => option.value === profile)?.label || '보안 확장'
}

function getScanProfileDescription(profile?: ScanProfile): string {
  return SCAN_PROFILE_OPTIONS.find((option) => option.value === profile)?.description || SCAN_PROFILE_OPTIONS[1].description
}

function getScanProfileBadgeClass(profile?: ScanProfile): string {
  switch (profile) {
    case 'security_core':
      return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300'
    case 'security_extended':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
    case 'full':
      return 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300'
    case 'quality':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
    case 'ci':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
  }
}

function getProjectContextReasonLabel(reason?: string | null): string | null {
  switch (reason) {
    case 'directory_scan':
      return '디렉터리 전체를 기준으로 분석했습니다.'
    case 'single_file_near_manifest':
      return '단일 파일이지만 같은 폴더의 manifest를 함께 고려했습니다.'
    case 'single_file_with_siblings':
      return '단일 파일이지만 같은 폴더의 여러 소스 파일을 함께 고려했습니다.'
    case 'explicit_project_path':
      return '사용자가 지정한 프로젝트 경로를 기준으로 manifest와 주변 파일을 함께 분석했습니다.'
    case 'explicit_single_file_near_manifest':
      return '사용자가 지정한 파일 경로 주변의 manifest를 기준으로 프로젝트 맥락을 포함했습니다.'
    case 'explicit_single_file_with_siblings':
      return '사용자가 지정한 파일 경로 주변의 여러 소스를 기준으로 프로젝트 맥락을 포함했습니다.'
    case 'explicit_file_parent':
      return '사용자가 지정한 파일의 부모 디렉터리를 프로젝트 기준 경로로 사용했습니다.'
    case 'archive_bundle':
      return '압축 업로드 묶음을 하나의 프로젝트로 분석했습니다.'
    case 'multi_file_upload':
      return '여러 파일 업로드를 하나의 프로젝트로 분석했습니다.'
    case 'single_file_upload':
      return '단일 파일 업로드라 프로젝트 manifest는 제외했습니다.'
    case 'code_snippet':
      return '붙여넣은 코드만 분석했습니다.'
    default:
      return null
  }
}

function updateHistoryAvailability(
  items: ScanHistoryItem[],
  scanId: string,
  available: boolean
): ScanHistoryItem[] {
  return items.map((item) =>
    item.scan_id === scanId
      ? { ...item, available }
      : item
  )
}

function buildScanHistoryGroups(items: ScanHistoryItem[]): ScanHistoryGroup[] {
  const groups = new Map<string, ScanHistoryGroup>()
  for (const item of items) {
    const key = item.target || '(대상 없음)'
    const existing = groups.get(key)
    if (existing) {
      existing.items.push(item)
      existing.totalIssues += item.issues_count
      if (String(item.timestamp || '') > String(existing.latestTimestamp || '')) {
        existing.latestTimestamp = item.timestamp
      }
      continue
    }
    groups.set(key, {
      key,
      label: key,
      items: [item],
      totalIssues: item.issues_count,
      latestTimestamp: item.timestamp,
    })
  }
  return Array.from(groups.values())
}

function getLatestHistoryItem(items: ScanHistoryItem[]): ScanHistoryItem | null {
  if (items.length === 0) {
    return null
  }
  return items.reduce((latest, item) =>
    String(item.timestamp || '') > String(latest.timestamp || '') ? item : latest
  )
}

export default function ScanPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [scanMode, setScanMode] = useState<ScanMode>('paste')
  const [targetPath, setTargetPath] = useState('')
  const [pastedCode, setPastedCode] = useState(SAMPLE_VULNERABLE_CODE.python || '')
  const [selectedLanguage, setSelectedLanguage] = useState('python')
  const [selectedProfile, setSelectedProfile] = useState<ScanProfile>('security_extended')
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [generateSbom, setGenerateSbom] = useState(false)
  const [includeProjectContext, setIncludeProjectContext] = useState(false)
  const [projectContextPath, setProjectContextPath] = useState('')
  const [enableLlmAdvisory, setEnableLlmAdvisory] = useState(false)
  const [llmAdvisoryPreferenceLoaded, setLlmAdvisoryPreferenceLoaded] = useState(false)

  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [scanResultSignature, setScanResultSignature] = useState<string | null>(null)
  const [loadedFromHistoryScanId, setLoadedFromHistoryScanId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([])
  const [scanRetentionDays, setScanRetentionDays] = useState<number | null>(null)
  const [historyScanModeFilter, setHistoryScanModeFilter] = useState<'all' | ScanMode>('all')
  const [historyProfileFilter, setHistoryProfileFilter] = useState<HistoryProfileFilter>('all')
  const [historyIssueFilter, setHistoryIssueFilter] = useState<HistoryIssueFilter>('all')
  const [historyTargetQuery, setHistoryTargetQuery] = useState('')
  const [historySort, setHistorySort] = useState<HistorySort>('latest')
  const [groupHistoryByTarget, setGroupHistoryByTarget] = useState(false)
  const [copiedCliGuide, setCopiedCliGuide] = useState(false)
  const deferredHistoryTargetQuery = useDeferredValue(historyTargetQuery)

  const handleOpenReport = async (scanId: string, severity?: 'CRITICAL' | 'HIGH') => {
    try {
      const params = new URLSearchParams({ format: 'html' })
      if (severity) params.set('severity', severity)
      await openAuthenticatedDocument(`/api/v1/scan/report/${scanId}?${params.toString()}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : '리포트를 여는 중 오류가 발생했습니다')
    }
  }

  const handleDownloadJsonReport = async (scanId: string) => {
    try {
      await downloadAuthenticatedFile(
        `/api/v1/scan/report/${scanId}?format=json`,
        `scan-report-${scanId}.json`
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'JSON 리포트 다운로드에 실패했습니다')
    }
  }

  const handleDownloadSbom = async (sbomId: string, scanId: string) => {
    try {
      await downloadSbomCycloneDx(sbomId, `sbom-${sbomId || scanId}.cdx.json`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'SBOM 다운로드에 실패했습니다')
    }
  }

  // Real-time progress state
  const [currentFile, setCurrentFile] = useState<string>('')
  const [filesScanned, setFilesScanned] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const elapsedTimerRef = useRef<NodeJS.Timeout | null>(null)
  const scanStartTimeRef = useRef<number>(0)
  const currentInputSignature = buildScanInputSignature(scanMode, {
    profile: selectedProfile,
    targetPath,
    pastedCode,
    selectedLanguage,
    uploadedFiles,
    includeProjectContext,
    projectContextPath,
    enableLlmAdvisory,
  })
  const isResultStale = Boolean(
    scanResult &&
    scanResultSignature &&
    scanResultSignature !== currentInputSignature &&
    !isScanning
  )
  const shouldShowHistorySection =
    !IS_DEMO_MODE &&
    (
      scanHistory.length > 0 ||
      scanRetentionDays !== null ||
      historyScanModeFilter !== 'all' ||
      historyProfileFilter !== 'all' ||
      historyIssueFilter !== 'all' ||
      historySort !== 'latest' ||
      historyTargetQuery.trim().length > 0
    )

  useEffect(() => {
    const saved = localStorage.getItem(LLM_ADVISORY_PREF_KEY)
    if (saved === 'true') {
      setEnableLlmAdvisory(true)
    } else if (saved === 'false') {
      setEnableLlmAdvisory(false)
    }
    setLlmAdvisoryPreferenceLoaded(true)
  }, [])

  useEffect(() => {
    if (!llmAdvisoryPreferenceLoaded) {
      return
    }
    localStorage.setItem(LLM_ADVISORY_PREF_KEY, String(enableLlmAdvisory))
  }, [enableLlmAdvisory, llmAdvisoryPreferenceLoaded])

  const applyScanResult = (result: ScanResult, signature: string) => {
    setScanResult(result)
    setScanResultSignature(signature)
    setLoadedFromHistoryScanId(null)
  }

  const loadRecentScans = useCallback(async (): Promise<void> => {
    const params = new URLSearchParams({ limit: '20', sort: historySort })
    if (historyScanModeFilter !== 'all') {
      params.set('scan_mode', historyScanModeFilter)
    }
    if (historyProfileFilter !== 'all') {
      params.set('profile', historyProfileFilter)
    }
    if (historyIssueFilter === 'with_issues') {
      params.set('has_issues', 'true')
    } else if (historyIssueFilter === 'clean_only') {
      params.set('has_issues', 'false')
    }
    if (deferredHistoryTargetQuery.trim()) {
      params.set('target_query', deferredHistoryTargetQuery.trim())
    }

    const response = await fetch(`${API_BASE}/api/v1/scan/recent?${params.toString()}`)
    if (!response.ok) {
      throw new Error('최근 스캔 기록을 불러오지 못했습니다')
    }
    const payload = await response.json()
    const items = Array.isArray(payload.items) ? payload.items : []
    const retentionDays =
      typeof payload.policy?.retention_days === 'number' ? payload.policy.retention_days : null
    setScanRetentionDays(retentionDays)
    setScanHistory(items)
    localStorage.setItem('scanHistory', JSON.stringify(items))
  }, [deferredHistoryTargetQuery, historyIssueFilter, historyProfileFilter, historyScanModeFilter, historySort])

  const updateHistoryWithFallbackItem = (historyItem: ScanHistoryItem) => {
    setScanHistory((prev) => {
      const updated = [historyItem, ...prev.filter((item) => item.scan_id !== historyItem.scan_id)].slice(0, 20)
      localStorage.setItem('scanHistory', JSON.stringify(updated))
      return updated
    })
  }

  const handleLoadSavedResult = async (scanId: string) => {
    try {
      setError(null)
      const response = await fetch(`${API_BASE}/api/v1/scan/result/${scanId}`)
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        if (response.status === 404) {
          setScanHistory((prev) => {
            const updated = updateHistoryAvailability(prev, scanId, false)
            localStorage.setItem('scanHistory', JSON.stringify(updated))
            return updated
          })
          throw new Error('서버에 저장된 결과를 찾지 못했습니다. 이 항목은 조회 불가로 표시했습니다.')
        }
        throw new Error(errData.detail || '저장된 스캔 결과를 불러오지 못했습니다')
      }
      const result = await response.json()
      setScanResult(result)
      setScanResultSignature(currentInputSignature)
      setLoadedFromHistoryScanId(scanId)
      setScanHistory((prev) => {
        const updated = updateHistoryAvailability(prev, scanId, true)
        localStorage.setItem('scanHistory', JSON.stringify(updated))
        return updated
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장된 스캔 결과를 불러오지 못했습니다')
    }
  }

  const handleDeleteSavedResult = async (scanId: string) => {
    try {
      setError(null)
      const response = await fetch(`${API_BASE}/api/v1/scan/result/${scanId}`, {
        method: 'DELETE',
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(payload.detail || '저장된 스캔 결과를 삭제하지 못했습니다')
      }

      setScanHistory((prev) => {
        const updated = prev.filter((item) => item.scan_id !== scanId)
        localStorage.setItem('scanHistory', JSON.stringify(updated))
        return updated
      })

      if (scanResult?.scan_id === scanId) {
        setScanResult(null)
        setScanResultSignature(null)
        setLoadedFromHistoryScanId(null)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장된 스캔 결과를 삭제하지 못했습니다')
    }
  }

  const handleDeleteSavedResults = async (scanIds: string[]) => {
    const uniqueScanIds = Array.from(new Set(scanIds.filter(Boolean)))
    if (uniqueScanIds.length === 0) {
      return
    }

    try {
      setError(null)
      const deleteResults = await Promise.allSettled(
        uniqueScanIds.map(async (scanId) => {
          const response = await fetch(`${API_BASE}/api/v1/scan/result/${scanId}`, {
            method: 'DELETE',
          })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok) {
            throw new Error(payload.detail || '저장된 스캔 결과를 삭제하지 못했습니다')
          }
          return scanId
        })
      )

      const failed = deleteResults.filter((result) => result.status === 'rejected')
      const deletedScanIds = deleteResults
        .filter((result): result is PromiseFulfilledResult<string> => result.status === 'fulfilled')
        .map((result) => result.value)

      if (deletedScanIds.length > 0) {
        setScanHistory((prev) => {
          const updated = prev.filter((item) => !deletedScanIds.includes(item.scan_id))
          localStorage.setItem('scanHistory', JSON.stringify(updated))
          return updated
        })

        if (scanResult?.scan_id && deletedScanIds.includes(scanResult.scan_id)) {
          setScanResult(null)
          setScanResultSignature(null)
          setLoadedFromHistoryScanId(null)
        }
      }

      if (failed.length > 0) {
        throw new Error(`선택한 스캔 ${uniqueScanIds.length}건 중 ${failed.length}건을 삭제하지 못했습니다`)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장된 스캔 결과를 삭제하지 못했습니다')
    }
  }

  const handleDeleteHistoryGroup = async (group: ScanHistoryGroup) => {
    if (!window.confirm(`"${group.label}" 대상의 저장된 스캔 ${group.items.length}건을 모두 삭제하시겠습니까?`)) {
      return
    }
    await handleDeleteSavedResults(group.items.map((item) => item.scan_id))
  }

  const handleCleanupExpiredHistory = async () => {
    try {
      setError(null)
      const response = await fetch(`${API_BASE}/api/v1/scan/recent/cleanup`, {
        method: 'POST',
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(payload.detail || '만료된 스캔 기록을 정리하지 못했습니다')
      }
      await loadRecentScans()
    } catch (e) {
      setError(e instanceof Error ? e.message : '만료된 스캔 기록을 정리하지 못했습니다')
    }
  }

  const renderHistoryRow = (item: ScanHistoryItem) => (
    <div
      key={item.scan_id}
      className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between"
    >
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-xs">
          {item.target}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
            {getScanModeLabel(item.scan_mode)}
          </span>
          <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${getScanProfileBadgeClass(item.profile)}`}>
            {getScanProfileLabel(item.profile)}
          </span>
          <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${
            item.analysis_scope === 'project'
              ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
          }`}>
            {getAnalysisScopeLabel(item.analysis_scope)}
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {item.scan_id}
          </span>
          {item.available === false && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
              조회 불가
            </span>
          )}
          {scanResult?.scan_id === item.scan_id && (
            <span className="rounded bg-cyan-100 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300">
              현재 표시 중
            </span>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {new Date(item.timestamp).toLocaleString('ko-KR')} · {item.files_scanned} 파일
        </p>
        {item.project_context_applied && (
          <p className="mt-1 text-xs text-violet-600 dark:text-violet-300">
            {getProjectContextReasonLabel(item.project_context_reason) || '프로젝트 manifest와 주변 파일을 함께 고려했습니다.'}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          item.issues_count === 0
            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {item.issues_count === 0 ? '안전' : `${item.issues_count}개 취약점`}
        </span>
        <button
          type="button"
          onClick={() => void handleLoadSavedResult(item.scan_id)}
          disabled={item.available === false}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          결과 다시 보기
        </button>
        <button
          type="button"
          onClick={() => void handleOpenReport(item.scan_id)}
          disabled={item.available === false}
          className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          리포트 열기
        </button>
        <button
          type="button"
          onClick={() => void handleDeleteSavedResult(item.scan_id)}
          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
        >
          삭제
        </button>
      </div>
    </div>
  )

  // Load scan history from server, fallback to local cache only if request fails.
  useEffect(() => {
    void loadRecentScans().catch(() => {
      const saved = localStorage.getItem('scanHistory')
      if (saved) {
        try {
          setScanHistory(JSON.parse(saved))
        } catch (e) {
          console.error('Failed to load scan history:', e)
        }
      }
    })
  }, [loadRecentScans])

  // Refresh history from server when a new scan completes. Fallback to local cache if needed.
  useEffect(() => {
    if (scanResult) {
      const historyItem: ScanHistoryItem = {
        scan_id: scanResult.scan_id,
        timestamp: scanResult.timestamp,
        target: scanResult.target || (scanMode === 'paste' ? 'Code snippet' : 'Uploaded files'),
        issues_count: scanResult.issues_count,
        files_scanned: scanResult.files_scanned,
        scan_mode: scanMode,
        profile: scanResult.profile || selectedProfile,
        available: true,
        analysis_scope: scanResult.analysis_scope,
        project_context_applied: scanResult.project_context_applied,
        project_context_reason: scanResult.project_context_reason,
        project_context_root: scanResult.project_context_root,
      }
      void loadRecentScans().catch(() => {
        updateHistoryWithFallbackItem(historyItem)
      })
    }
  }, [loadRecentScans, scanResult, scanMode, selectedProfile])

  const handlePathScan = async () => {
    if (!targetPath.trim()) {
      setError('스캔할 경로를 입력하세요')
      return
    }
    const scanSignature = buildScanInputSignature('path', {
      targetPath,
      profile: selectedProfile,
      enableLlmAdvisory,
    })

    // Demo mode - path scan not supported
    if (IS_DEMO_MODE) {
      setError('데모 모드에서는 경로 스캔이 지원되지 않습니다. "코드 붙여넣기" 탭을 사용해주세요.')
      return
    }

    setIsScanning(true)
    setError(null)
    setScanProgress(0)
    setScanResult(null)
    setCurrentFile('')
    setFilesScanned(0)
    setTotalFiles(0)
    setElapsedTime(0)

    // Start elapsed time counter
    scanStartTimeRef.current = Date.now()
    elapsedTimerRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - scanStartTimeRef.current) / 1000))
    }, 100)

    try {
      // Use streaming endpoint for real-time progress
      const response = await fetch(`${API_BASE}/api/v1/scan/path/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: targetPath,
          profile: selectedProfile,
          llm_advisory: enableLlmAdvisory,
          recursive: true,
          include_patterns: ['*.py', '*.js', '*.ts', '*.java', '*.go', '*.xml'],
          generate_sbom: generateSbom,
        })
      })

      if (!response.ok) {
        const errData = await response.json()
        const detail = String(errData.detail || '')
        if (detail.startsWith('Path not found on server:')) {
          throw new Error(
            '서버에서 해당 경로를 찾을 수 없습니다. 브라우저에서 접속 중인 다른 PC의 로컬 C: 경로는 직접 스캔할 수 없습니다. 파일 업로드를 사용하세요. 백엔드가 Docker라면 컨테이너 내부 경로나 마운트된 볼륨 경로만 스캔할 수 있습니다.'
          )
        }
        throw new Error(detail || 'Scan failed')
      }

      // Read SSE stream
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('Stream not available')
      }

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // Process complete SSE messages
        const lines = buffer.split('\n\n')
        buffer = lines.pop() || '' // Keep incomplete message in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))

              switch (data.event) {
                case 'start':
                  setTotalFiles(data.total_files)
                  break

                case 'progress':
                  setCurrentFile(data.current_file)
                  setFilesScanned(data.files_scanned)
                  setScanProgress(data.progress_percent)
                  break

                case 'file_error':
                  console.warn(`File error: ${data.file}`, data.error)
                  break

                case 'complete':
                  setScanProgress(100)
                  applyScanResult(data.result, scanSignature)
                  break
              }
            } catch (parseError) {
              console.error('Failed to parse SSE data:', parseError)
            }
          }
        }
      }
    } catch (e: any) {
      setError(e.message || '스캔 중 오류가 발생했습니다')
    } finally {
      // Stop elapsed timer
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current)
        elapsedTimerRef.current = null
      }
      setIsScanning(false)
    }
  }

  const handleCodeScan = async () => {
    if (!pastedCode.trim()) {
      setError('스캔할 코드를 입력하세요')
      return
    }
    if (includeProjectContext && !projectContextPath.trim()) {
      setError('프로젝트 맥락을 포함하려면 서버 기준 프로젝트 경로를 입력하세요')
      return
    }
    const scanSignature = buildScanInputSignature('paste', {
      profile: selectedProfile,
      pastedCode,
      selectedLanguage,
      includeProjectContext,
      projectContextPath,
      enableLlmAdvisory,
    })

    setIsScanning(true)
    setError(null)
    setScanResult(null)
    setElapsedTime(0)

    // Start elapsed time counter
    scanStartTimeRef.current = Date.now()
    elapsedTimerRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - scanStartTimeRef.current) / 1000))
    }, 100)

    try {
      // Demo mode - use client-side scanner
      if (IS_DEMO_MODE) {
        // Simulate scanning delay
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700))

        const langExt: Record<string, string> = {
          python: 'py', javascript: 'js', typescript: 'ts',
          java: 'java', go: 'go', php: 'php', ruby: 'rb', csharp: 'cs'
        }
        const filename = `code.${langExt[selectedLanguage] || 'txt'}`
        const result = demoScanCode(pastedCode, selectedLanguage, filename)
        applyScanResult({ ...result, profile: selectedProfile } as any, scanSignature)
        return
      }

      const response = await fetch(`${API_BASE}/api/v1/scan/code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: pastedCode,
          profile: selectedProfile,
          language: selectedLanguage,
          filename: `code.${selectedLanguage === 'python' ? 'py' : selectedLanguage === 'javascript' ? 'js' : selectedLanguage}`,
          include_project_context: includeProjectContext,
          project_context_path: includeProjectContext ? projectContextPath.trim() : null,
          llm_advisory: enableLlmAdvisory,
        })
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.detail || 'Scan failed')
      }

      const result = await response.json()
      applyScanResult(result, scanSignature)
    } catch (e: any) {
      if (IS_DEMO_MODE) {
        setError('데모 모드에서 오류가 발생했습니다')
      } else {
        setError(e.message || '스캔 중 오류가 발생했습니다')
      }
    } finally {
      // Stop elapsed timer
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current)
        elapsedTimerRef.current = null
      }
      setIsScanning(false)
    }
  }

  const handleFileUpload = async () => {
    if (uploadedFiles.length === 0) {
      setError('업로드할 파일을 선택하세요')
      return
    }
    if (includeProjectContext && !projectContextPath.trim()) {
      setError('프로젝트 맥락을 포함하려면 서버 기준 프로젝트 경로를 입력하세요')
      return
    }
    const scanSignature = buildScanInputSignature('upload', {
      profile: selectedProfile,
      uploadedFiles,
      includeProjectContext,
      projectContextPath,
      enableLlmAdvisory,
    })

    setIsScanning(true)
    setError(null)
    setScanResult(null)
    setElapsedTime(0)

    // Start elapsed time counter
    scanStartTimeRef.current = Date.now()
    elapsedTimerRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - scanStartTimeRef.current) / 1000))
    }, 100)

    try {
      // Demo mode - read files and scan locally
      if (IS_DEMO_MODE) {
        const allIssues: any[] = []
        const analyzersUsed = new Set<string>()
        let totalDuration = 0

        for (const file of uploadedFiles) {
          const content = await file.text()
          const ext = file.name.split('.').pop()?.toLowerCase() || ''
          const langMap: Record<string, string> = {
            py: 'python', js: 'javascript', ts: 'typescript',
            java: 'java', go: 'go', php: 'php', rb: 'ruby', cs: 'csharp'
          }
          const language = langMap[ext] || 'javascript'

          // Simulate delay per file
          await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300))

          const result = demoScanCode(content, language, file.name)
          allIssues.push(...result.issues)
          result.analyzers_used.forEach(a => analyzersUsed.add(a))
          totalDuration += result.duration_ms
        }

        const summary: Record<string, number> = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 }
        allIssues.forEach(issue => summary[issue.severity]++)

        applyScanResult({
          scan_id: 'demo_' + Math.random().toString(36).substring(2, 15),
          status: 'completed',
          timestamp: new Date().toISOString(),
          duration_ms: totalDuration,
          files_scanned: uploadedFiles.length,
          issues_count: allIssues.length,
          issues: allIssues,
          summary,
          analyzers_used: Array.from(analyzersUsed),
          target: `${uploadedFiles.length}개 파일`,
          profile: selectedProfile,
          is_demo: true,
        } as any, scanSignature)
        return
      }

      const formData = new FormData()
      uploadedFiles.forEach(file => {
        formData.append('files', file)
      })
      formData.append('profile', selectedProfile)
      formData.append('generate_sbom', String(generateSbom))
      formData.append('llm_advisory', String(enableLlmAdvisory))
      formData.append('include_project_context', String(includeProjectContext))
      if (includeProjectContext) {
        formData.append('project_context_path', projectContextPath.trim())
      }

      const response = await fetch(`${getUploadApiBase()}/api/v1/scan/upload`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(await readResponseErrorMessage(response, 'Upload scan failed'))
      }

      const result = await response.json()
      applyScanResult(result, scanSignature)
    } catch (e: any) {
      setError(e.message || '파일 스캔 중 오류가 발생했습니다')
    } finally {
      // Stop elapsed timer
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current)
        elapsedTimerRef.current = null
      }
      setIsScanning(false)
    }
  }

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    setUploadedFiles(prev => [...prev, ...files])
  }

  const handleCopyCliGuide = async () => {
    const installCommand = 'pip install "securityscanner[server]"'
    try {
      await navigator.clipboard.writeText(installCommand)
      setCopiedCliGuide(true)
      setTimeout(() => setCopiedCliGuide(false), 2000)
    } catch (copyError) {
      console.error('Failed to copy CLI install command:', copyError)
      setError('CLI 설치 명령 복사에 실패했습니다. 수동으로 복사해주세요: pip install "securityscanner[server]"')
    }
  }

  const severityColors: Record<string, string> = {
    CRITICAL: 'bg-red-600 text-white',
    HIGH: 'bg-orange-500 text-white',
    MEDIUM: 'bg-yellow-500 text-black',
    LOW: 'bg-blue-500 text-white',
    INFO: 'bg-gray-500 text-white',
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pt-16 lg:pt-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Demo Mode Banner */}
        {IS_DEMO_MODE && (
          <div className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">!</span>
              <div>
                <h3 className="font-semibold text-amber-800 dark:text-amber-400">
                  데모 모드로 실행 중
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-500 mt-1">
                  백엔드 서버 없이 브라우저에서 클라이언트 사이드 분석만 수행합니다.
                  <strong> &quot;코드 붙여넣기&quot;</strong> 또는 <strong>&quot;파일 업로드&quot;</strong>를 사용해 실제 취약점 탐지를 테스트해보세요.
                </p>
                <p className="text-xs text-amber-600 dark:text-amber-600 mt-2">
                  지원 취약점: SQL Injection, XSS, Command Injection, Path Traversal, Hardcoded Secrets 등 10+
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Security Scan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Scan files, directories or code for vulnerabilities
          </p>
        </div>
        <div className="mb-6 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-4 text-sm text-slate-700 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-semibold text-slate-900">코드 반출 없이 검사하려면 로컬 CLI 또는 GitLab Runner를 사용하세요</p>
              <p className="mt-1 text-slate-600">
                브라우저 업로드 없이도 고객 환경에서 직접 스캔하고, SaaS에는 메타데이터 결과만 전송할 수 있습니다.
              </p>
              <p className="mt-1 font-mono text-xs text-slate-700">pip install &quot;securityscanner[server]&quot;</p>
            </div>
            <button
              type="button"
              onClick={handleCopyCliGuide}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
            >
              {copiedCliGuide ? '설치 명령 복사됨' : 'CLI 설치 명령 복사'}
            </button>
          </div>
        </div>
        {/* Scan Mode Tabs */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 mb-6">
          <div className="flex border-b border-slate-200 dark:border-slate-700">
            {[
              { id: 'path', label: '경로 스캔', icon: '/' },
              { id: 'upload', label: '파일 업로드', icon: '+' },
              { id: 'paste', label: '코드 붙여넣기', icon: '<>' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setScanMode(tab.id as ScanMode)}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  scanMode === tab.id
                    ? 'text-cyan-600 border-b-2 border-cyan-600 bg-cyan-50 dark:bg-cyan-900/20'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/40">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                <span className="mb-2 block">분석 프로필</span>
                <select
                  value={selectedProfile}
                  onChange={(event) => setSelectedProfile(event.target.value as ScanProfile)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  {SCAN_PROFILE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {getScanProfileDescription(selectedProfile)}
              </p>
              <label className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={enableLlmAdvisory}
                  onChange={(event) => setEnableLlmAdvisory(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span>
                  <span className="block font-medium text-slate-700 dark:text-slate-200">AI FP advisory</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    deepseek-r1 로컬 모델이 각 finding의 오탐 가능성을 참고 의견으로만 표시합니다. 탐지 수와 severity는 바꾸지 않습니다.
                  </span>
                </span>
              </label>
            </div>

            {/* Path Scan Mode */}
            {scanMode === 'path' && (
              <div className="space-y-4">
                {IS_DEMO_MODE ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                      데모 모드에서 사용 불가
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                      경로 스캔은 백엔드 서버가 필요합니다.<br/>
                      <strong>&quot;코드 붙여넣기&quot;</strong> 또는 <strong>&quot;파일 업로드&quot;</strong> 탭을 사용해주세요.
                    </p>
                    <button
                      onClick={() => setScanMode('paste')}
                      className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg transition-colors"
                    >
                      코드 붙여넣기로 이동
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        스캔할 디렉터리 또는 파일 경로
                      </label>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={targetPath}
                          onChange={(e) => setTargetPath(e.target.value)}
                          placeholder="C:\projects\my-app 또는 /home/user/project"
                          className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                        />
                        <button
                          onClick={handlePathScan}
                          disabled={isScanning}
                          className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors"
                        >
                          {isScanning ? '스캔 중...' : '스캔 시작'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      * 서버가 직접 접근 가능한 경로만 스캔합니다. 현재처럼 Docker 백엔드라면 컨테이너 내부 경로나 마운트된 볼륨 경로만 가능합니다. 로컬 PC의 C: 경로는 파일 업로드를 사용하세요.
                    </p>
                    <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={generateSbom}
                        onChange={(e) => setGenerateSbom(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                      />
                      CycloneDX SBOM 함께 생성
                    </label>
                  </>
                )}
              </div>
            )}

            {/* File Upload Mode */}
            {scanMode === 'upload' && (
              <div className="space-y-4">
                <div
                  onDrop={handleFileDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-cyan-500 transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={(e) => setUploadedFiles(Array.from(e.target.files || []))}
                    className="hidden"
                    accept=".py,.js,.ts,.java,.go,.rb,.php,.cs,.cpp,.c,.h"
                  />
                  <svg className="w-12 h-12 mx-auto text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-slate-600 dark:text-slate-400">
                    파일을 드래그하거나 클릭해서 선택
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    .py, .js, .ts, .java, .go 등 지원
                  </p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      선택된 파일 ({uploadedFiles.length}개)
                    </p>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {uploadedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded">
                          <span className="text-sm text-slate-600 dark:text-slate-400 truncate">{file.name}</span>
                          <button
                            onClick={() => setUploadedFiles(prev => prev.filter((_, i) => i !== idx))}
                            className="text-red-500 hover:text-red-700"
                          >
                            삭제
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={handleFileUpload}
                      disabled={isScanning}
                      className="w-full px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors"
                    >
                      {isScanning ? '스캔 중...' : '업로드 후 스캔'}
                    </button>
                    <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={generateSbom}
                        onChange={(e) => setGenerateSbom(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                      />
                      아카이브 업로드 시 CycloneDX SBOM 생성
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={includeProjectContext}
                        onChange={(e) => setIncludeProjectContext(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                      />
                      단일 업로드에도 프로젝트 맥락 포함
                    </label>
                    {includeProjectContext && (
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                          프로젝트 기준 경로
                        </label>
                        <input
                          type="text"
                          value={projectContextPath}
                          onChange={(e) => setProjectContextPath(e.target.value)}
                          placeholder="C:\\dev\\analyzer\\data\\test4"
                          className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                        />
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          서버가 접근 가능한 프로젝트 경로를 입력하면, 업로드한 파일과 함께 같은 경로의 manifest와 주변 파일까지 고려해 dependency, license, duplication 규칙을 같이 계산합니다.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Paste Code Mode */}
            {scanMode === 'paste' && (
              <div className="space-y-4">
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      언어 선택
                    </label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="typescript">TypeScript</option>
                      <option value="java">Java</option>
                      <option value="go">Go</option>
                      <option value="php">PHP</option>
                      <option value="ruby">Ruby</option>
                      <option value="csharp">C#</option>
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      const sampleCode = SAMPLE_VULNERABLE_CODE[selectedLanguage]
                      if (sampleCode) {
                        setPastedCode(sampleCode)
                      }
                    }}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
                  >
                    샘플 코드 로드
                  </button>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    코드 입력
                  </label>
                  <p className="mb-3 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs text-slate-700 dark:border-cyan-900/50 dark:bg-cyan-950/30 dark:text-slate-300">
                    첫 테스트는 샘플 코드가 자동 입력됩니다. 바로 <span className="font-semibold">코드 스캔</span>을 누르면 결과와 리포트 버튼을 확인할 수 있습니다.
                  </p>
                  <label className="mb-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={includeProjectContext}
                      onChange={(e) => setIncludeProjectContext(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                    />
                    코드 붙여넣기에도 프로젝트 맥락 포함
                  </label>
                  {includeProjectContext && (
                    <div className="mb-3 space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        프로젝트 기준 경로
                      </label>
                      <input
                        type="text"
                        value={projectContextPath}
                        onChange={(e) => setProjectContextPath(e.target.value)}
                        placeholder="C:\\dev\\analyzer\\data\\test4"
                        className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                      />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        붙여넣은 코드만 검사하면 파일 단위 규칙만 적용됩니다. 이 경로를 함께 지정하면 서버가 같은 프로젝트의 manifest와 주변 파일을 같이 분석합니다.
                      </p>
                    </div>
                  )}
                  <textarea
                    value={pastedCode}
                    onChange={(e) => setPastedCode(e.target.value)}
                    placeholder="스캔할 코드를 여기에 붙여넣으세요..."
                    rows={12}
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-900 text-green-400 font-mono text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleCodeScan}
                  disabled={isScanning}
                  className="w-full px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors"
                >
                  {isScanning ? '스캔 중...' : '코드 스캔'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress */}
        {isScanning && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
            <div className="space-y-4">
              {/* Header with spinner and elapsed time */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      보안 스캔 진행 중...
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {filesScanned} / {totalFiles} 파일 완료
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-mono font-bold text-cyan-600 dark:text-cyan-400">
                    {Math.floor(elapsedTime / 60).toString().padStart(2, '0')}:
                    {(elapsedTime % 60).toString().padStart(2, '0')}
                  </p>
                  <p className="text-xs text-slate-500">경과 시간</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>진행률</span>
                  <span>{scanProgress}%</span>
                </div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-300"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
              </div>

              {/* Current file being scanned */}
              {currentFile && (
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                    현재 스캔 중인 파일:
                  </p>
                  <p className="text-sm font-mono text-slate-700 dark:text-slate-300 truncate">
                    {currentFile}
                  </p>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="text-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{filesScanned}</p>
                  <p className="text-xs text-slate-500">스캔 완료</p>
                </div>
                <div className="text-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{totalFiles - filesScanned}</p>
                  <p className="text-xs text-slate-500">남은 파일</p>
                </div>
                <div className="text-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {filesScanned > 0 && elapsedTime > 0
                      ? Math.round(filesScanned / elapsedTime * 10) / 10
                      : '-'
                    }
                  </p>
                  <p className="text-xs text-slate-500">파일/초</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700 dark:text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {scanResult && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  스캔 결과 요약
                </h2>
                {(scanResult as any).is_demo && (
                  <span className="px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-medium rounded-full">
                    DEMO 결과
                  </span>
                )}
              </div>
              <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
                <div className="flex flex-col gap-1 md:flex-row md:flex-wrap md:items-center md:gap-4">
                  <span>
                    스캔 ID: <span className="font-mono text-slate-900 dark:text-white">{scanResult.scan_id}</span>
                  </span>
                  <span>
                    시각: <span className="text-slate-900 dark:text-white">{new Date(scanResult.timestamp).toLocaleString('ko-KR')}</span>
                  </span>
                  {scanResult.target && (
                    <span>
                      대상: <span className="text-slate-900 dark:text-white">{scanResult.target}</span>
                    </span>
                  )}
                  <span>
                    프로필: <span className={`rounded px-2 py-0.5 text-xs font-semibold ${getScanProfileBadgeClass(scanResult.profile)}`}>{getScanProfileLabel(scanResult.profile)}</span>
                  </span>
                </div>
              </div>
              {isResultStale && (
                <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
                  현재 보이는 결과는 이전 입력 기준입니다. 파일, 경로 또는 코드를 변경했으므로 다시 스캔해야 최신 결과가 반영됩니다.
                </div>
              )}
              {loadedFromHistoryScanId === scanResult.scan_id && (
                <div className="mb-4 rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-900 dark:border-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-100">
                  저장된 스캔 결과를 다시 불러왔습니다. 이 결과는 현재 입력이 아니라 선택한 스캔 ID 기준입니다.
                </div>
              )}
              <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                scanResult.analysis_scope === 'project'
                  ? 'border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-800 dark:bg-violet-900/20 dark:text-violet-100'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300'
              }`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getScanProfileBadgeClass(scanResult.profile)}`}>
                    {getScanProfileLabel(scanResult.profile)}
                  </span>
                  <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold dark:bg-slate-900/40">
                    {getAnalysisScopeLabel(scanResult.analysis_scope)}
                  </span>
                  {scanResult.project_context_applied ? (
                    <span>
                      이 결과는 대상 파일만이 아니라 같은 디렉터리 또는 업로드 묶음의 manifest와 주변 소스를 함께 본 결과입니다.
                    </span>
                  ) : (
                    <span>
                      이 결과는 현재 파일 또는 코드 조각만 기준으로 분석했습니다. 프로젝트 manifest 기반 규칙은 제외될 수 있습니다.
                    </span>
                  )}
                </div>
                {(scanResult.project_context_reason || scanResult.project_context_root) && (
                  <div className="mt-2 text-xs">
                    {scanResult.project_context_reason && (
                      <p>{getProjectContextReasonLabel(scanResult.project_context_reason)}</p>
                    )}
                    {scanResult.project_context_root && (
                      <p className="mt-1 break-all">
                        프로젝트 기준 경로: <span className="font-mono">{scanResult.project_context_root}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{scanResult.files_scanned}</p>
                  <p className="text-sm text-slate-500">스캔한 파일</p>
                </div>
                <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{scanResult.issues_count}</p>
                  <p className="text-sm text-slate-500">발견된 취약점</p>
                </div>
                <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{(scanResult.duration_ms / 1000).toFixed(2)}s</p>
                  <p className="text-sm text-slate-500">소요 시간</p>
                </div>
                <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-cyan-600">{scanResult.analyzers_used?.length || 0}</p>
                  <p className="text-sm text-slate-500">사용된 분석기</p>
                </div>
              </div>

              {/* Severity breakdown */}
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(scanResult.summary).map(([severity, count]) => (
                  count > 0 && (
                    <span key={severity} className={`px-3 py-1 rounded-full text-sm font-medium ${severityColors[severity]}`}>
                      {severity}: {count}
                    </span>
                  )
                ))}
              </div>

              {/* Analyzers used */}
              {scanResult.analyzers_used && scanResult.analyzers_used.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">사용된 분석기</p>
                  <div className="flex flex-wrap gap-2">
                    {scanResult.analyzers_used.map(analyzer => (
                      <span key={analyzer} className="px-2 py-1 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 text-xs rounded">
                        {analyzer}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Report Download */}
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                {scanResult.sbom_summary && (
                  <div className="mb-3 rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-900 dark:border-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-100">
                    <p className="font-medium">SBOM 생성 완료</p>
                    <p className="mt-1 text-xs text-cyan-800 dark:text-cyan-200">
                      생태계 {scanResult.sbom_summary.ecosystems.join(', ') || 'unknown'} / 컴포넌트 {scanResult.sbom_summary.component_count}개 / 취약점 {scanResult.sbom_summary.vulnerability_count}개
                    </p>
                  </div>
                )}

                {scanResult.sbom_status === 'failed' && scanResult.sbom_error && (
                  <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
                    SBOM 생성 실패: {scanResult.sbom_error}
                  </div>
                )}

                {(scanResult as any).is_demo ? (
                  <div className="flex flex-wrap gap-2">
                    {/* Demo mode - JSON download only */}
                    <button
                      onClick={() => {
                        const dataStr = JSON.stringify(scanResult, null, 2)
                        const blob = new Blob([dataStr], { type: 'application/json' })
                        const url = URL.createObjectURL(blob)
                        const a = document.createElement('a')
                        a.href = url
                        a.download = `scan-report-${scanResult.scan_id}.json`
                        a.click()
                        URL.revokeObjectURL(url)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      JSON 다운로드
                    </button>
                    <span className="flex items-center text-xs text-slate-500 dark:text-slate-400">
                      * 데모 모드에서는 JSON 다운로드만 지원됩니다
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Large result warning */}
                    {scanResult.issues_count > 1000 && (
                      <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                        <p className="text-sm text-amber-700 dark:text-amber-400">
                          대용량 결과 ({scanResult.issues_count.toLocaleString()}개) - 필터링된 리포트 사용을 권장합니다.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {/* HTML Report - Default 1000 limit */}
                      <button
                        type="button"
                        onClick={() => void handleOpenReport(scanResult.scan_id)}
                      className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        HTML 리포트
                      </button>

                      {/* Critical Only */}
                      {scanResult.summary?.CRITICAL > 0 && (
                        <button
                          type="button"
                          onClick={() => void handleOpenReport(scanResult.scan_id, 'CRITICAL')}
                          className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          CRITICAL만 ({scanResult.summary.CRITICAL.toLocaleString()})
                        </button>
                      )}

                      {/* High Only */}
                      {scanResult.summary?.HIGH > 0 && (
                        <button
                          type="button"
                          onClick={() => void handleOpenReport(scanResult.scan_id, 'HIGH')}
                          className="flex items-center gap-2 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          HIGH만 ({scanResult.summary.HIGH.toLocaleString()})
                        </button>
                      )}

                      {/* JSON Download */}
                      <button
                        type="button"
                        onClick={() => void handleDownloadJsonReport(scanResult.scan_id)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        JSON
                      </button>

                      {scanResult.sbom_id && (
                        <a
                          href={`/sbom/${scanResult.sbom_id}`}
                          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h18M3 12h18M3 19h18" />
                          </svg>
                          SBOM 대시보드
                        </a>
                      )}
                      {scanResult.sbom_id && scanResult.sbom_cyclonedx_json && (
                        <button
                          type="button"
                          onClick={() => void handleDownloadSbom(scanResult.sbom_id!, scanResult.scan_id)}
                          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          CycloneDX SBOM
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Issues List */}
            {scanResult.issues.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    발견된 취약점 ({scanResult.issues_count})
                  </h2>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-700 max-h-[600px] overflow-y-auto">
                  {scanResult.issues.map((issue, index) => (
                    <IssueItem key={buildIssueReactKey(issue, index)} issue={issue} />
                  ))}
                </div>
              </div>
            )}

            {scanResult.issues_count === 0 && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-8 text-center">
                <svg className="w-16 h-16 mx-auto text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-green-700 dark:text-green-400">
                  취약점이 발견되지 않았습니다
                </h3>
                <p className="text-green-600 dark:text-green-500 mt-2">
                  스캔한 코드에서 보안 문제가 감지되지 않았습니다.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Scan History */}
        {shouldShowHistorySection && (
          <div className="mt-8 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  최근 스캔 기록
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  최근 스캔 결과는 서버에 저장되며{scanRetentionDays ? ` ${scanRetentionDays}일 동안 보관됩니다.` : ' 보관 기간 정책을 따릅니다.'} 항목별 삭제와 만료 기록 정리가 가능합니다.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={groupHistoryByTarget}
                    onChange={(event) => setGroupHistoryByTarget(event.target.checked)}
                    className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 dark:border-slate-600"
                  />
                  대상별 그룹 보기
                </label>
                {scanRetentionDays && (
                  <button
                    type="button"
                    onClick={() => void handleCleanupExpiredHistory()}
                    className="text-xs text-slate-400 hover:text-red-500"
                  >
                    만료 기록 정리
                  </button>
                )}
              </div>
            </div>
            <div className="grid gap-3 border-b border-slate-200 p-4 dark:border-slate-700 md:grid-cols-5">
              <label className="text-xs text-slate-500 dark:text-slate-400">
                <span className="mb-1 block">스캔 방식</span>
                <select
                  value={historyScanModeFilter}
                  onChange={(event) => setHistoryScanModeFilter(event.target.value as 'all' | ScanMode)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="all">전체</option>
                  <option value="path">경로 스캔</option>
                  <option value="upload">파일 업로드</option>
                  <option value="paste">코드 붙여넣기</option>
                </select>
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                <span className="mb-1 block">분석 프로필</span>
                <select
                  value={historyProfileFilter}
                  onChange={(event) => setHistoryProfileFilter(event.target.value as HistoryProfileFilter)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="all">전체</option>
                  {SCAN_PROFILE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                <span className="mb-1 block">취약점 유무</span>
                <select
                  value={historyIssueFilter}
                  onChange={(event) => setHistoryIssueFilter(event.target.value as HistoryIssueFilter)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="all">전체</option>
                  <option value="with_issues">취약점 있음</option>
                  <option value="clean_only">취약점 없음</option>
                </select>
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                <span className="mb-1 block">정렬</span>
                <select
                  value={historySort}
                  onChange={(event) => setHistorySort(event.target.value as HistorySort)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="latest">최신순</option>
                  <option value="issues_desc">취약점 많은 순</option>
                  <option value="target_asc">대상 이름순</option>
                </select>
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                <span className="mb-1 block">프로젝트/대상 검색</span>
                <input
                  type="text"
                  value={historyTargetQuery}
                  onChange={(event) => setHistoryTargetQuery(event.target.value)}
                  placeholder="경로, 파일명, zip 이름"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </label>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-700 max-h-64 overflow-y-auto">
              {scanHistory.length === 0 && (
                <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
                  현재 필터 조건에 맞는 최근 스캔 기록이 없습니다.
                </div>
              )}
              {scanHistory.length > 0 && groupHistoryByTarget && buildScanHistoryGroups(scanHistory).map((group) => (
                <div key={group.key} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                  <div className="bg-slate-50 px-4 py-3 dark:bg-slate-900/40">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {group.label}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          최근 {group.items.length}회 스캔 · 누적 {group.totalIssues}개 취약점 · 최신 {new Date(group.latestTimestamp).toLocaleString('ko-KR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const latestItem = getLatestHistoryItem(group.items)
                            if (latestItem) {
                              void handleLoadSavedResult(latestItem.scan_id)
                            }
                          }}
                          disabled={getLatestHistoryItem(group.items)?.available === false}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          최신 결과 보기
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteHistoryGroup(group)}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          그룹 전체 삭제
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-700">
                    {group.items.map((item) => renderHistoryRow(item))}
                  </div>
                </div>
              ))}
              {scanHistory.length > 0 && !groupHistoryByTarget && scanHistory.map((item) => renderHistoryRow(item))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

function IssueItem({ issue }: { issue: Issue }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const hasSnippet = Boolean(issue.code_snippet && issue.code_snippet.trim())
  const fpAdvisory = issue.llm_fp_advisory
  const formatIssueType = (rawType: string): string => {
    if (rawType === 'Argument Injection') {
      return 'Command Injection (Argument)'
    }
    return rawType.replace(/_/g, ' ')
  }

  const severityColors: Record<string, string> = {
    CRITICAL: 'bg-red-600 text-white',
    HIGH: 'bg-orange-500 text-white',
    MEDIUM: 'bg-yellow-500 text-black',
    LOW: 'bg-blue-500 text-white',
    INFO: 'bg-gray-500 text-white',
  }

  return (
    <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
      <div
        className="flex items-start justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3">
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${severityColors[issue.severity]}`}>
            {issue.severity}
          </span>
          <div>
            <p className="font-medium text-slate-900 dark:text-white">
              {formatIssueType(issue.type)}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {issue.message}
            </p>
            <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
              <span>{issue.file}:{issue.line}</span>
              {issue.cwe && (
                <a href={`https://cwe.mitre.org/data/definitions/${issue.cwe.replace('CWE-', '')}.html`}
                   target="_blank" rel="noopener noreferrer"
                   className="text-cyan-500 hover:underline">
                  {issue.cwe}
                </a>
              )}
              {issue.analyzer && (
                <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-600 rounded">
                  {issue.analyzer}
                </span>
              )}
              {fpAdvisory && (
                <span className={`px-1.5 py-0.5 rounded ${fpAdvisory.likely_fp ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'}`}>
                  {fpAdvisory.likely_fp
                    ? `AI FP ${Math.round((fpAdvisory.fp_probability ?? fpAdvisory.confidence ?? 0) * 100)}%`
                    : 'AI FP 낮음'}
                </span>
              )}
            </div>
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {isExpanded && (
        <div className="mt-4 ml-8">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="grid gap-2 text-xs text-slate-500 dark:text-slate-400 sm:grid-cols-2">
              <p>규칙 ID: {issue.rule_id || '없음'}</p>
              <p>신뢰도: {Math.round((issue.confidence || 0) * 100)}%</p>
            </div>
            {hasSnippet ? (
              <>
                <p className="mt-3 mb-2 text-xs text-slate-500 dark:text-slate-400">코드 스니펫</p>
                <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-sm text-green-400">
                  <code>{issue.code_snippet}</code>
                </pre>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                표시된 코드 스니펫이 없습니다. 상세 메타데이터만 제공합니다.
              </p>
            )}
            {fpAdvisory && (
              <div className="mt-3 rounded-lg border border-cyan-100 bg-white p-3 text-sm dark:border-cyan-900/40 dark:bg-slate-900/70">
                <div className="flex flex-wrap items-center gap-2">
                  <AdvisoryBadge tone={fpAdvisory.likely_fp ? 'amber' : 'emerald'}>
                    {fpAdvisory.likely_fp ? 'AI 의견: FP 가능성' : 'AI 의견: FP 가능성 낮음'}
                  </AdvisoryBadge>
                  <AdvisoryBadge>{fpAdvisory.model}</AdvisoryBadge>
                  {fpAdvisory.cached && <AdvisoryBadge tone="emerald">캐시</AdvisoryBadge>}
                  {fpAdvisory.advisory_source === 'static_template' && (
                    <AdvisoryBadge tone="amber">정적 안내</AdvisoryBadge>
                  )}
                </div>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  {fpAdvisory.rationale_ko || '근거가 제공되지 않았습니다.'}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  advisory-only · baseline: {fpAdvisory.baseline_ref}
                </p>
              </div>
            )}
          </div>
          <LLMAdvisoryPanel issue={issue} vulnerabilityType={formatIssueType(issue.type)} />
        </div>
      )}
    </div>
  )
}

function AdvisoryBadge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'cyan' | 'amber' | 'emerald' | 'slate' }) {
  const classes: Record<typeof tone, string> = {
    cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    slate: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  }
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${classes[tone]}`}>{children}</span>
}

function AdvisorySkeleton() {
  return (
    <div className="mt-3 space-y-2" aria-label="AI 응답 로딩">
      <div className="h-3 w-11/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      <div className="h-3 w-10/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      <div className="h-3 w-8/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      <div className="h-3 w-9/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    </div>
  )
}

function LLMAdvisoryPanel({ issue, vulnerabilityType }: { issue: Issue; vulnerabilityType: string }) {
  const [activeTask, setActiveTask] = useState<LLMAdvisoryTask | null>(null)
  const [responses, setResponses] = useState<Partial<Record<LLMAdvisoryTask, LLMAdvisoryResponse>>>({})
  const [loadingTask, setLoadingTask] = useState<LLMAdvisoryTask | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedTask, setCopiedTask] = useState<LLMAdvisoryTask | null>(null)
  const [feedback, setFeedback] = useState<Partial<Record<LLMAdvisoryTask, 'up' | 'down'>>>({})

  const requestAdvisory = async (task: LLMAdvisoryTask, retryForKorean = true) => {
    if (loadingTask && retryForKorean) return
    setActiveTask(task)
    setLoadingTask(task)
    setError(null)
    try {
      const endpoint = task === 'fix' ? '/api/v1/llm/fix' : '/api/v1/llm/explain'
      const body = task === 'fix'
        ? {
            vulnerability_type: vulnerabilityType,
            cwe_id: issue.cwe || 'CWE-Unknown',
            code_snippet: issue.code_snippet || issue.message,
            language: issue.language || 'python',
            preserve_functionality: true,
          }
        : {
            vulnerability_type: vulnerabilityType,
            cwe_id: issue.cwe || 'CWE-Unknown',
            severity: issue.severity,
            file_path: issue.file,
            line_number: issue.line,
            code_snippet: issue.code_snippet,
            language: issue.language || 'python',
            include_remediation: true,
          }
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        throw new Error(await readResponseErrorMessage(response, 'AI 보조 응답을 가져오지 못했습니다.'))
      }
      const payload = await response.json() as LLMAdvisoryResponse
      if (retryForKorean && payload.advisory_source === 'ai_generated' && payload.content && !hasKorean(payload.content)) {
        await requestAdvisory(task, false)
        return
      }
      setResponses((prev) => ({ ...prev, [task]: payload }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI 보조 응답을 가져오지 못했습니다.')
    } finally {
      setLoadingTask(null)
    }
  }

  const currentResponse = activeTask ? responses[activeTask] : null

  const handleCopy = async () => {
    if (!activeTask || !currentResponse?.content) return
    try {
      await navigator.clipboard.writeText(currentResponse.content)
      setCopiedTask(activeTask)
      setTimeout(() => setCopiedTask(null), 1500)
    } catch {
      setError('클립보드 복사에 실패했습니다.')
    }
  }

  return (
    <div className="mt-3 rounded-lg border border-cyan-100 bg-white p-3 dark:border-cyan-900/40 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          <Bot className="h-4 w-4 text-cyan-500" aria-hidden="true" />
          <span>AI 보조 분석</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void requestAdvisory('explain')}
            disabled={loadingTask !== null}
            className="inline-flex items-center gap-1 rounded border border-cyan-200 px-2.5 py-1.5 text-xs font-medium text-cyan-700 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-cyan-800 dark:text-cyan-300 dark:hover:bg-cyan-950/40"
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            AI 설명
          </button>
          <button
            type="button"
            onClick={() => void requestAdvisory('fix')}
            disabled={loadingTask !== null}
            className="inline-flex items-center gap-1 rounded border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            수정 제안
          </button>
        </div>
      </div>

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        AI 보조 내용은 참고용입니다. 정적 분석 결과가 1차 진단 기준이며 탐지 수와 심각도에는 반영되지 않습니다.
      </p>

      {loadingTask && <AdvisorySkeleton />}

      {error && (
        <div className="mt-3 rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          {error}
        </div>
      )}

      {currentResponse && !loadingTask && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {currentResponse.advisory_source === 'ai_generated' ? (
              <AdvisoryBadge tone="cyan">AI 응답</AdvisoryBadge>
            ) : (
              <AdvisoryBadge tone="amber">AI 응답 실패 - 정적 안내</AdvisoryBadge>
            )}
            {currentResponse.cached && <AdvisoryBadge tone="emerald">캐시</AdvisoryBadge>}
            <AdvisoryBadge>{currentResponse.model}</AdvisoryBadge>
            {typeof currentResponse.elapsed_ms === 'number' && (
              <span className="text-xs text-slate-400">{Math.round(currentResponse.elapsed_ms)}ms</span>
            )}
          </div>

          <div
            className="prose prose-sm max-w-none rounded bg-slate-50 p-3 text-sm text-slate-700 dark:prose-invert dark:bg-slate-950/50 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: renderLLMMarkdown(currentResponse.content) }}
          />

          {activeTask === 'fix' && currentResponse.advisory_source === 'ai_generated' && (
            <p className="text-xs text-amber-600 dark:text-amber-300">
              AI 생성 수정안입니다. 적용 전 기능 영향, 테스트 결과, 라이선스/정책 적합성을 검토하세요.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => activeTask && void requestAdvisory(activeTask)}
              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              다시 생성
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copiedTask === activeTask ? '복사됨' : '복사'}
            </button>
            <button
              type="button"
              onClick={() => activeTask && setFeedback((prev) => ({ ...prev, [activeTask]: 'up' }))}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${activeTask && feedback[activeTask] === 'up' ? 'border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'}`}
              aria-label="AI 응답이 도움이 됨"
            >
              <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => activeTask && setFeedback((prev) => ({ ...prev, [activeTask]: 'down' }))}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${activeTask && feedback[activeTask] === 'down' ? 'border-rose-300 text-rose-700 dark:text-rose-300' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'}`}
              aria-label="AI 응답이 도움이 되지 않음"
            >
              <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
