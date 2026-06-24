'use client'

import { useEffect, useMemo, useState } from 'react'

import type { ContractPerformanceAnalyzerRow, SnapshotResult } from '@/lib/evidence'
import {
  computeMacroAverages,
  fetchContractPerformance,
  formatCI,
  formatFloat,
  formatPct,
  sumNegatives,
  sumPositives,
} from '@/lib/evidence'

type TabType = 'realCorpusSla' | 'snapshotSla' | 'realCorpusReference' | 'syntheticRegression'

function buildReason(row: ContractPerformanceAnalyzerRow): string {
  const reasons: string[] = []

  if (row.evidence_kind === 'synthetic_benchmark') {
    reasons.push('Synthetic 회귀: 고객 코드 정확도 SLA 아님')
  }

  if (row.evidence_kind === 'real_corpus') {
    if (row.meets_commercial_thresholds === false) reasons.push('Gate FAIL')
    if (row.meets_wilson_thresholds === false) reasons.push('Wilson CI 하한 미달')
    if (row.meets_sla_sample_size === false) reasons.push('n(positive)<50(권장)')
  }

  return reasons.length ? reasons.join(', ') : '-'
}

export default function ValidationSection() {
  const [activeTab, setActiveTab] = useState<TabType>('realCorpusSla')
  const [rows, setRows] = useState<ContractPerformanceAnalyzerRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchContractPerformance(controller.signal)
      .then((data) => setRows(data.analyzers))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
    return () => controller.abort()
  }, [])

  const derived = useMemo(() => {
    const all = rows ?? []

    const realSla = all.filter((r) => r.evidence_kind === 'real_corpus' && r.contract_eligible)
    const realRef = all.filter((r) => r.evidence_kind === 'real_corpus' && !r.contract_eligible)
    const snapshotSla = all.filter((r) => r.evidence_kind === 'snapshot' && r.contract_eligible)
    const synthetic = all.filter((r) => r.evidence_kind === 'synthetic_benchmark')

    const snapshotGroups = new Map<string, SnapshotResult>()
    for (const r of snapshotSla) {
      if (!r.snapshot) continue
      snapshotGroups.set(r.snapshot.name, r.snapshot)
    }

    const posTotal = realSla.reduce((acc, r) => acc + sumPositives(r), 0)
    const macro = computeMacroAverages(realSla)

    return {
      realSla,
      realRef,
      snapshotSla,
      snapshotGroups: Array.from(snapshotGroups.values()).sort((a, b) => a.name.localeCompare(b.name)),
      synthetic,
      posTotal,
      macro,
    }
  }, [rows])

  const tabs: Array<{ id: TabType; label: string; count: number; sla: boolean }> = [
    { id: 'realCorpusSla', label: `Real Corpus SLA (${derived.realSla.length})`, count: derived.realSla.length, sla: true },
    { id: 'snapshotSla', label: `Snapshot SLA (${derived.snapshotSla.length})`, count: derived.snapshotSla.length, sla: true },
    { id: 'realCorpusReference', label: `Real Corpus 참고 (${derived.realRef.length})`, count: derived.realRef.length, sla: false },
    { id: 'syntheticRegression', label: `Synthetic 회귀 (${derived.synthetic.length})`, count: derived.synthetic.length, sla: false },
  ]

  const isLoading = rows === null && error === null

  return (
    <section id="validation" className="py-20 lg:py-32 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block text-accent-600 dark:text-accent-400 font-semibold text-sm uppercase tracking-wider mb-4">
            Commercial Validation
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            근거 기반 검증(SoT 자동 반영)
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            모든 수치는 `artifacts/contracts/latest/contract_performance.json`(SoT)에서 직접 로드됩니다. 계약서에 “정확도 SLA”로 표기 가능한 항목은
            `contract_eligible=true`로 한정합니다.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full font-medium transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-accent-600 text-white shadow-lg shadow-accent-500/30'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                {tab.count}
              </span>
              {tab.sla && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                  SLA
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading && <div className="text-center text-slate-500 dark:text-slate-400">데이터 로딩 중…</div>}
        {error && (
          <div className="text-center text-red-600 dark:text-red-400">
            Evidence 로드 실패: {error}
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              백엔드 실행(`uvicorn unified_analyzers.server.main:app --port 8000`) 및 Evidence 생성 여부를 확인하세요.
            </div>
          </div>
        )}

        {!isLoading && !error && (
          <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            {activeTab === 'realCorpusSla' && (
              <div className="p-6">
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">Analyzer</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">TP</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">FP</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">FN</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">Precision</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">Recall</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">F1</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">CI95(P/R)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {derived.realSla.map((r) => {
                        const metrics = r.result?.metrics
                        const confusion = r.result?.confusion
                        const ci = r.wilson_ci_95
                        return (
                          <tr key={r.analyzer} className="border-t border-slate-200 dark:border-slate-700">
                            <td className="px-6 py-4 font-mono text-sm text-slate-900 dark:text-white">{r.analyzer}</td>
                            <td className="px-6 py-4 text-center text-emerald-600 dark:text-emerald-400 font-medium">{confusion?.tp ?? 0}</td>
                            <td className="px-6 py-4 text-center">{confusion?.fp ?? 0}</td>
                            <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400">{confusion?.fn ?? 0}</td>
                            <td className="px-6 py-4 text-center text-emerald-600 dark:text-emerald-400 font-medium">{formatPct(metrics?.precision ?? 0)}</td>
                            <td className="px-6 py-4 text-center text-blue-600 dark:text-blue-400 font-medium">{formatPct(metrics?.recall ?? 0)}</td>
                            <td className="px-6 py-4 text-center text-purple-600 dark:text-purple-400 font-medium">{metrics ? formatFloat(metrics.f1, 3) : 'n/a'}</td>
                            <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 font-mono">
                              {formatCI(ci?.precision ?? null)} / {formatCI(ci?.recall ?? null)}
                              <div className="text-[10px] mt-1 opacity-80">
                                n(P)={ci?.n_precision ?? 0}, n(R)={ci?.n_recall ?? 0}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-3">
                  <span>
                    계약 가능 분석기 {derived.realSla.length}개 / 양성 표본 합계 {derived.posTotal} (Macro 평균)
                  </span>
                  <div className="flex gap-6">
                    <span>
                      Precision <strong className="text-emerald-600">{formatPct(derived.macro.precision, 1)}</strong>
                    </span>
                    <span>
                      Recall <strong className="text-blue-600">{formatPct(derived.macro.recall, 1)}</strong>
                    </span>
                    <span>
                      F1 <strong className="text-purple-600">{formatFloat(derived.macro.f1, 3)}</strong>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'snapshotSla' && (
              <div className="p-6 space-y-4">
                {derived.snapshotGroups.map((s) => (
                  <div key={s.name} className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-slate-900 dark:text-white">{s.name}</h4>
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        {formatPct(s.match_rate, 0)} match
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {s.analyzers.map((a) => (
                        <code key={a} className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-slate-700 dark:text-slate-300">
                          {a}
                        </code>
                      ))}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      Expected {s.expected_issue_count}, Actual {s.actual_issue_count} · Fixture `{s.fixture_dir}`
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'realCorpusReference' && (
              <div className="p-6">
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800 mb-6">
                  <div className="font-semibold text-amber-800 dark:text-amber-300">Real Corpus 참고(계약 불가)</div>
                  <div className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                    Gate 수치는 존재하지만, Wilson CI 하한 또는 표본 크기 권장치를 만족하지 못해 계약서 “정확도 SLA”로는 표기하지 않습니다.
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">Analyzer</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">Precision</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">Recall</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">CI95(P/R)</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {derived.realRef.map((r) => {
                        const metrics = r.result?.metrics
                        const ci = r.wilson_ci_95
                        return (
                          <tr key={r.analyzer} className="border-t border-slate-200 dark:border-slate-700">
                            <td className="px-6 py-4 font-mono text-sm text-slate-900 dark:text-white">{r.analyzer}</td>
                            <td className="px-6 py-4 text-center text-slate-700 dark:text-slate-300">{formatPct(metrics?.precision ?? 0)}</td>
                            <td className="px-6 py-4 text-center text-slate-700 dark:text-slate-300">{formatPct(metrics?.recall ?? 0)}</td>
                            <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 font-mono">
                              {formatCI(ci?.precision ?? null)} / {formatCI(ci?.recall ?? null)}
                              <div className="text-[10px] mt-1 opacity-80">
                                pos={sumPositives(r)}, neg={sumNegatives(r)}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{buildReason(r)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'syntheticRegression' && (
              <div className="p-6">
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800 mb-6">
                  <div className="font-semibold text-amber-800 dark:text-amber-300">Synthetic 회귀(계약 불가)</div>
                  <div className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                    합성 fixture 기반 “회귀 방지” 목적의 검증입니다. 임의 고객 코드 정확도 SLA로 표기하지 않습니다.
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <table className="w-full">
                    <thead className="bg-slate-100 dark:bg-slate-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">Analyzer</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">Precision</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">Recall</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">Evidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {derived.synthetic.map((r) => {
                        const metrics = r.result?.metrics
                        return (
                          <tr key={r.analyzer} className="border-t border-slate-200 dark:border-slate-700">
                            <td className="px-6 py-4 font-mono text-sm text-slate-900 dark:text-white">{r.analyzer}</td>
                            <td className="px-6 py-4 text-center text-slate-700 dark:text-slate-300">{formatPct(metrics?.precision ?? 0)}</td>
                            <td className="px-6 py-4 text-center text-slate-700 dark:text-slate-300">{formatPct(metrics?.recall ?? 0)}</td>
                            <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 font-mono">{r.evidence_path ?? 'n/a'}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
