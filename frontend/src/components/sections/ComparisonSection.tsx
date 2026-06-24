'use client'

import { useEffect, useMemo, useState } from 'react'

import type { CompetitiveBenchmarkLatest, CompetitiveScorecardItem } from '@/lib/evidence'
import {
  computeScorecardMacro,
  fetchCompetitiveBenchmarkLatest,
  formatFloat,
  formatPct,
} from '@/lib/evidence'

type ToolKey = 'securityscanner' | 'bandit' | 'semgrep' | 'sonarqube'

function macroFromOursSubset(ours: Array<Record<string, unknown>> | string | undefined) {
  // Guard: API may return string path instead of array data
  if (!ours || !Array.isArray(ours)) {
    return { precision: 0, recall: 0, f1: 0, fpr: 0, fnr: 0, n: 0 }
  }
  const rows = ours
    .map((r) => ({
      precision: Number(r.precision),
      recall: Number(r.recall),
      f1: Number(r.f1),
      fpr: Number(r.fpr),
      fnr: Number(r.fnr),
    }))
    .filter((r) => Number.isFinite(r.precision) && Number.isFinite(r.recall) && Number.isFinite(r.f1))

  if (rows.length === 0) {
    return { precision: 0, recall: 0, f1: 0, fpr: 0, fnr: 0, n: 0 }
  }

  return {
    precision: rows.reduce((a, r) => a + r.precision, 0) / rows.length,
    recall: rows.reduce((a, r) => a + r.recall, 0) / rows.length,
    f1: rows.reduce((a, r) => a + r.f1, 0) / rows.length,
    fpr: rows.reduce((a, r) => a + r.fpr, 0) / rows.length,
    fnr: rows.reduce((a, r) => a + r.fnr, 0) / rows.length,
    n: rows.length,
  }
}

export default function ComparisonSection() {
  const [data, setData] = useState<CompetitiveBenchmarkLatest | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchCompetitiveBenchmarkLatest(controller.signal)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
    return () => controller.abort()
  }, [])

  const computed = useMemo(() => {
    const report = data?.report
    const ours = macroFromOursSubset(report?.ours_metrics_subset)
    const bandit = data?.bandit_scorecard?.results ? computeScorecardMacro(data.bandit_scorecard.results as CompetitiveScorecardItem[]) : null
    const semgrep = data?.semgrep_scorecard?.results ? computeScorecardMacro(data.semgrep_scorecard.results as CompetitiveScorecardItem[]) : null

    const evaluatedAnalyzers = new Set<string>()
    for (const r of data?.bandit_scorecard?.results ?? []) evaluatedAnalyzers.add(r.analyzer)
    for (const r of data?.semgrep_scorecard?.results ?? []) evaluatedAnalyzers.add(r.analyzer)

    return {
      manifest: report?.manifest ?? 'n/a',
      timestamp: report?.timestamp ?? 'n/a',
      evaluatedAnalyzerCount: evaluatedAnalyzers.size,
      ours,
      bandit,
      semgrep,
    }
  }, [data])

  const tools: Array<{ key: ToolKey; name: string; type: string; highlight?: boolean }> = [
    { key: 'securityscanner', name: 'SecurityScanner', type: 'Commercial', highlight: true },
    { key: 'bandit', name: 'Bandit', type: 'OSS' },
    { key: 'semgrep', name: 'Semgrep', type: 'OSS/Pro' },
    { key: 'sonarqube', name: 'SonarQube', type: 'Community/Pro' },
  ]

  const rows = [
    {
      name: 'Benchmark 범위',
      values: {
        securityscanner: `${computed.evaluatedAnalyzerCount} analyzers`,
        bandit: `${computed.evaluatedAnalyzerCount} analyzers`,
        semgrep: `${computed.evaluatedAnalyzerCount} analyzers`,
        sonarqube: '미측정',
      },
    },
    {
      name: 'Macro Precision',
      values: {
        securityscanner: computed.ours.n ? formatPct(computed.ours.precision, 1) : 'n/a',
        bandit: computed.bandit ? formatPct(computed.bandit.precision, 1) : 'n/a',
        semgrep: computed.semgrep ? formatPct(computed.semgrep.precision, 1) : 'n/a',
        sonarqube: '미측정',
      },
    },
    {
      name: 'Macro Recall',
      values: {
        securityscanner: computed.ours.n ? formatPct(computed.ours.recall, 1) : 'n/a',
        bandit: computed.bandit ? formatPct(computed.bandit.recall, 1) : 'n/a',
        semgrep: computed.semgrep ? formatPct(computed.semgrep.recall, 1) : 'n/a',
        sonarqube: '미측정',
      },
    },
    {
      name: 'Macro F1',
      values: {
        securityscanner: computed.ours.n ? formatFloat(computed.ours.f1, 3) : 'n/a',
        bandit: computed.bandit ? formatFloat(computed.bandit.f1, 3) : 'n/a',
        semgrep: computed.semgrep ? formatFloat(computed.semgrep.f1, 3) : 'n/a',
        sonarqube: '미측정',
      },
    },
  ]

  return (
    <section id="comparison" className="py-20 lg:py-32 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block text-brand-600 dark:text-brand-400 font-semibold text-sm uppercase tracking-wider mb-4">
            Competitive (Evidence-Based)
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            근거 기반 비교(재현 가능)
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            경쟁사 우위/열위 주장은 동일 코퍼스·동일 지표·재현 가능한 아티팩트가 있을 때만 표시합니다.
            SonarQube는 본 리포지토리에서 아직 동일 조건으로 측정하지 않아 “미측정”으로 표기합니다.
          </p>
        </div>

        {!data && !error && <div className="text-center text-slate-500 dark:text-slate-400">데이터 로딩 중…</div>}
        {error && (
          <div className="text-center text-red-600 dark:text-red-400">
            벤치마크 데이터 로드 실패: {error}
          </div>
        )}

        {data && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-5 px-6 text-slate-600 dark:text-slate-400 font-medium min-w-[180px]">
                      항목
                    </th>
                    {tools.map((t) => (
                      <th
                        key={t.key}
                        className={`py-5 px-6 text-center min-w-[140px] ${
                          t.highlight ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <div className="font-bold">{t.name}</div>
                        <div className={`text-xs mt-1 ${t.highlight ? 'text-brand-200' : 'text-slate-500'}`}>{t.type}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.name} className="border-b border-slate-200 dark:border-slate-700">
                      <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{r.name}</td>
                      {tools.map((t) => (
                        <td key={t.key} className={`py-4 px-6 text-center ${t.highlight ? 'bg-brand-50 dark:bg-brand-900/20 font-semibold' : ''}`}>
                          {(r.values as any)[t.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 text-sm text-slate-500 space-y-1 text-center">
              <p>근거: `artifacts/benchmarks/competitive/latest/competitive_report.md` (timestamp={computed.timestamp})</p>
              <p>manifest: `{computed.manifest}`</p>
              <p>Bandit/Semgrep 매핑은 CWE 기반 1차 매핑이며(리포트 Notes 참조), 도구 설정/룰셋에 따라 변동될 수 있습니다.</p>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

