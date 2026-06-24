import { API_URL } from './api'

export type EvidenceKind = 'real_corpus' | 'snapshot' | 'synthetic_benchmark' | 'missing'

export interface WilsonCI95 {
  precision: [number, number] | null
  recall: [number, number] | null
  n_precision: number
  n_recall: number
}

export interface ConfusionCounts {
  tp: number
  fp: number
  fn: number
  tn: number
}

export interface DatasetCounts {
  benign: number
  known_attack: number
  obfuscated: number
}

export interface Metrics {
  precision: number
  recall: number
  f1: number
  fpr: number
  fnr: number
  meets_commercial_thresholds?: boolean
}

export interface RealCorpusResult {
  analyzer: string
  counts: DatasetCounts
  confusion: ConfusionCounts
  metrics: Metrics
  runtime_ms?: number
  notes?: string[]
}

export interface SnapshotResult {
  name: string
  fixture_dir: string
  snapshot_path: string
  analyzers: string[]
  match: boolean
  match_rate: number
  expected_issue_count: number
  actual_issue_count: number
  missing_count: number
  extra_count: number
}

export interface ContractPerformanceAnalyzerRow {
  analyzer: string
  tier: string
  type: string
  commercial_grade: string
  evidence_kind: EvidenceKind
  evidence_path?: string
  result?: RealCorpusResult
  snapshot?: SnapshotResult
  meets_commercial_thresholds?: boolean
  wilson_ci_95?: WilsonCI95
  meets_wilson_thresholds?: boolean
  meets_sla_sample_size?: boolean
  contract_eligible: boolean
}

export interface ContractPerformance {
  generated_at: string
  format: string
  version: number
  sources: {
    analyzer_tracks?: string
    real_corpus_results?: string[]
    snapshot_metrics?: string
    synthetic_results?: string
    synthetic_summary?: string
  }
  analyzers: ContractPerformanceAnalyzerRow[]
}

export interface CompetitiveScorecardItem {
  analyzer: string
  tool: string
  confusion: ConfusionCounts
  metrics: Metrics
  samples: number
}

export interface CompetitiveScorecard {
  tool: string
  results: CompetitiveScorecardItem[]
}

export interface CompetitiveBenchmarkLatest {
  report: {
    timestamp: string
    manifest: string
    ours_results: string
    tools: Record<string, unknown>
    scorecard: Array<{ tool: string; scorecard: string }>
    notes?: string[]
    ours_metrics_subset?: Array<Record<string, unknown>>
  }
  bandit_scorecard?: CompetitiveScorecard
  semgrep_scorecard?: CompetitiveScorecard
}

// API_URL은 ./api에서 import (단일 소스)

export async function fetchContractPerformance(signal?: AbortSignal): Promise<ContractPerformance> {
  const res = await fetch(`${API_URL}/api/v1/evidence/contract-performance`, {
    signal,
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`Failed to load contract performance (${res.status})`)
  }
  return res.json()
}

export async function fetchCompetitiveBenchmarkLatest(signal?: AbortSignal): Promise<CompetitiveBenchmarkLatest> {
  const res = await fetch(`${API_URL}/api/v1/evidence/benchmarks/competitive/latest`, {
    signal,
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`Failed to load competitive benchmark (${res.status})`)
  }
  return res.json()
}

export function formatPct(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`
}

export function formatFloat(value: number, digits = 3): string {
  return Number.isFinite(value) ? value.toFixed(digits) : 'n/a'
}

export function formatCI(ci: [number, number] | null, digits = 3): string {
  if (!ci) return 'n/a'
  return `[${ci[0].toFixed(digits)}, ${ci[1].toFixed(digits)}]`
}

export function sumPositives(row: ContractPerformanceAnalyzerRow): number {
  const counts = row.result?.counts
  if (!counts) return 0
  return (counts.known_attack || 0) + (counts.obfuscated || 0)
}

export function sumNegatives(row: ContractPerformanceAnalyzerRow): number {
  return row.result?.counts?.benign || 0
}

export function computeMacroAverages(rows: ContractPerformanceAnalyzerRow[]) {
  if (rows.length === 0) {
    return { precision: 0, recall: 0, f1: 0 }
  }
  const precision = rows.reduce((acc, r) => acc + (r.result?.metrics?.precision ?? 0), 0) / rows.length
  const recall = rows.reduce((acc, r) => acc + (r.result?.metrics?.recall ?? 0), 0) / rows.length
  const f1 = rows.reduce((acc, r) => acc + (r.result?.metrics?.f1 ?? 0), 0) / rows.length
  return { precision, recall, f1 }
}

export function computeScorecardMacro(items: CompetitiveScorecardItem[]) {
  if (items.length === 0) {
    return { precision: 0, recall: 0, f1: 0, fpr: 0, fnr: 0 }
  }
  const precision = items.reduce((acc, i) => acc + (i.metrics?.precision ?? 0), 0) / items.length
  const recall = items.reduce((acc, i) => acc + (i.metrics?.recall ?? 0), 0) / items.length
  const f1 = items.reduce((acc, i) => acc + (i.metrics?.f1 ?? 0), 0) / items.length
  const fpr = items.reduce((acc, i) => acc + (i.metrics?.fpr ?? 0), 0) / items.length
  const fnr = items.reduce((acc, i) => acc + (i.metrics?.fnr ?? 0), 0) / items.length
  return { precision, recall, f1, fpr, fnr }
}

