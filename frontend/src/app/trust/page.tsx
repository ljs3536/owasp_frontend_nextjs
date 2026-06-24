import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Trust & Evidence | Security Scanner',
  description:
    '근거 검증 페이지: 외부 공개 가능한 성능 기준선 (clean hold-out 12/15, weak_random N=1 caveat, Q2 blind 2/12), 내부 게이트, 한계 인정, 공개 리포트.',
}

type EvidenceRow = {
  metric: string
  value: string
  caveat?: string
  source: string
}

const EXTERNAL_BASELINE: EvidenceRow[] = [
  {
    metric: 'Integrity-clean hold-out (generic-only)',
    value: '12/15 PASS',
    caveat:
      '주의: weak_random PASS는 hold-out 내 positive sample N=1입니다. 단일 CVE 샘플(reNgine GHSA 계열)이 신규 generic 룰로 탐지된 결과이며, 통계적으로 강한 일반화 증거 아님.',
    source: 'reports/PHASE3_7_WEAK_RANDOM_ARTIFACT_DIR_2026-04-23.md',
  },
  {
    metric: 'Q2 blind corpus (generic-only)',
    value: '2/12 PASS',
    caveat:
      '이미 triage된 corpus라 외부 claim 갱신 근거로 사용하지 않음. 정직한 baseline으로만 공개.',
    source: 'configs/blind_corpus_collection_spec_2026_q3.json',
  },
  {
    metric: 'Q3 blind corpus',
    value: '대기 중 (후보 0건)',
    caveat:
      'GitHub Advisory DB에 published ≥ 2026-04-21 PyPI 후보가 축적될 때까지 측정 불가. 현재 1201건 harvest 중 적격 0건.',
    source: 'reports/Q3_BLIND_OBSERVATION_2026-04-26.md',
  },
  {
    metric: 'OWASP Java Benchmark',
    value: '11/11 categories × Score 100.0',
    caveat:
      '합성 코퍼스 — 실제 고객 코드 성능 지표 아님. 상용 SLA 근거로는 hold-out/blind만 사용.',
    source: 'artifacts/owasp_bench/',
  },
]

const INTERNAL_GATES: EvidenceRow[] = [
  {
    metric: '엔지니어 제보 회귀 게이트',
    value: '491 tests PASS, overall=PASS',
    source: 'scripts/ci/verify_engineer_reported_issues.py',
  },
  {
    metric: 'Self-scan (Dogfooding)',
    value: 'Critical 실질 0건 (메타 탐지 14건 전수 검토)',
    source: 'reports/SELF_SCAN_2026-04-21.md',
  },
  {
    metric: 'Bridge 룰 (3 언어 대칭)',
    value: '9개 룰 (Python 7 + Java 1 + JS 1)',
    caveat:
      'XSS/logging/path/sqli/ssrf direct/cmd_injection/ssrf interprocedural + Java AuthZ + JS NestJS',
    source: 'reports/PHASE4_COMPLETE_2026-04-24.md',
  },
  {
    metric: 'Framework Semantic Extractors',
    value: '5개 (Flask / Django / FastAPI / Spring·Servlet / Express·NestJS)',
    source: 'src/unified_analyzers/core/taint/',
  },
  {
    metric: 'Public claim drift 게이트',
    value: 'CI 통합, stale 11/15 자동 차단',
    source: 'scripts/ci/verify_public_claims.py',
  },
]

const LIMITATIONS: { title: string; detail: string }[] = [
  {
    title: 'FAIL 분석기 3개 (외부 공개)',
    detail:
      'auth_bypass (recall 0.071), file_upload (recall 0.000), ssrf (recall 0.800). 정직한 추적 중이며 공개 리포트로 원인 분류함.',
  },
  {
    title: 'weak_random N=1 한계',
    detail:
      'hold-out positive 샘플 1건. PASS 표시는 정확하나 일반화 강도는 약함. 추후 확장된 weak_random 샘플 집합에서의 재측정이 필요함.',
  },
  {
    title: 'Q3 blind 측정 대기',
    detail:
      '새 blind window 후보가 축적되기 전까지 외부 claim 12/15 유지. Phase 3.x/4 구조 작업의 실제 blind 일반화 효과는 측정되지 않음.',
  },
  {
    title: '합성 코퍼스 한계',
    detail:
      'OWASP Java Benchmark 100.0은 합성 데이터 기준이며 실제 고객 코드 성능을 보장하지 않음. SLA 근거로 사용하지 않음.',
  },
]

const PUBLIC_REPORTS: { title: string; path: string }[] = [
  { title: 'Charter Claim 갱신', path: 'reports/CHARTER_CLAIM_UPDATE_2026-04-23.md' },
  { title: 'Phase 3 wave 완주 (6 bridge rules)', path: 'reports/PHASE3_WAVE_COMPLETE_2026-04-23.md' },
  { title: 'Phase 3.6 SSRF interprocedural', path: 'reports/PHASE3_6_SSRF_HELPER_FLOW_2026-04-23.md' },
  { title: 'Phase 3.7 weak_random N=1 honest update', path: 'reports/PHASE3_7_WEAK_RANDOM_ARTIFACT_DIR_2026-04-23.md' },
  { title: 'Phase 4 3-language symmetry 완주', path: 'reports/PHASE4_COMPLETE_2026-04-24.md' },
  { title: 'Hold-out failure triage', path: 'reports/HOLDOUT_FAILURE_TRIAGE_2026-04-23.md' },
  { title: 'Generalization 정직 점검', path: 'reports/GENERALIZATION_CHECK_2026-04-24.md' },
  { title: 'Q3 blind 관찰', path: 'reports/Q3_BLIND_OBSERVATION_2026-04-26.md' },
  { title: 'Self-scan dogfooding', path: 'reports/SELF_SCAN_2026-04-21.md' },
  { title: 'Claim drift fix log', path: 'reports/CLAIM_DRIFT_FIX_2026-04-27.md' },
]

const VERIFICATION_COMMANDS = [
  {
    purpose: '엔지니어 제보 회귀 게이트',
    command: 'python scripts/ci/verify_engineer_reported_issues.py',
  },
  {
    purpose: '공개 claim drift 검증',
    command: 'python scripts/ci/verify_public_claims.py',
  },
  {
    purpose: 'Clean hold-out 재측정',
    command:
      'SECURITYSCANNER_ENABLE_HOLDOUT_SIGNATURES=0 python scripts/commercial_validation.py --profile real_corpus --manifest artifacts/holdout/manifest_holdout_integrity_clean.jsonl --min-confidence 0.60',
  },
  {
    purpose: '자체 스캔',
    command:
      'python -m unified_analyzers.cli scan src/unified_analyzers --format sarif --min-severity low > artifacts/self_scan/self_scan_full.sarif',
  },
]

export default function TrustPage() {
  return (
    <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20 pb-16 dark:bg-slate-950">
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="mb-12">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">
            Trust & Evidence
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-900 dark:text-slate-50">
            근거 검증 페이지
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-600 dark:text-slate-400">
            모든 외부 공개 수치는 재현 가능한 측정 결과만 사용합니다. 한계도 같이 적습니다 — 우리가
            공개 가능한 가장 정확한 상태를 그대로 보여드립니다.
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-500">
            마지막 갱신: 2026-04-27 · Charter Principle 준수 · CI 자동 검증
          </p>
        </header>

        {/* Section 1: External baseline */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            1. 외부 공개 가능한 성능 기준선
          </h2>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            계약서 · 조달 제출 · 영업 자료에 사용 가능한 수치입니다. 모든 수치에 caveat가 붙는
            경우 반드시 함께 표기합니다.
          </p>
          <div className="space-y-4">
            {EXTERNAL_BASELINE.map((row) => (
              <article
                key={row.metric}
                className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {row.metric}
                  </h3>
                  <span className="text-xl font-mono font-bold text-cyan-700 dark:text-cyan-400">
                    {row.value}
                  </span>
                </div>
                {row.caveat && (
                  <p className="mb-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    ⚠ {row.caveat}
                  </p>
                )}
                <p className="text-xs font-mono text-slate-500 dark:text-slate-500">
                  source: {row.source}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Section 2: Internal gates */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            2. 내부 품질 게이트
          </h2>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            구조적 신뢰성 보장 장치입니다. 외부 SLA 약정 근거로는 사용하지 않으며,
            엔지니어링 품질 신호로 공개합니다.
          </p>
          <div className="space-y-3">
            {INTERNAL_GATES.map((row) => (
              <article
                key={row.metric}
                className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-medium text-slate-900 dark:text-slate-100">{row.metric}</h3>
                  <span className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {row.value}
                  </span>
                </div>
                {row.caveat && (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{row.caveat}</p>
                )}
                <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-500">
                  source: {row.source}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Section 3: Limitations */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            3. 한계 인정
          </h2>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            우리가 아직 못하는 것을 그대로 적습니다. 이게 평가 무결성 Charter의 핵심입니다.
          </p>
          <div className="space-y-3">
            {LIMITATIONS.map((row) => (
              <article
                key={row.title}
                className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-5 dark:bg-amber-950/30"
              >
                <h3 className="font-semibold text-amber-900 dark:text-amber-200">{row.title}</h3>
                <p className="mt-2 text-sm text-amber-900/90 dark:text-amber-200/80">
                  {row.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Section 4: Public reports */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            4. 공개 리포트
          </h2>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            모든 주장은 추적 가능합니다. 상세는 저장소 내 리포트를 직접 확인하실 수 있습니다.
          </p>
          <ul className="space-y-2 text-sm">
            {PUBLIC_REPORTS.map((row) => (
              <li
                key={row.path}
                className="flex flex-col gap-1 rounded border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-slate-900 dark:text-slate-100">{row.title}</span>
                <code className="text-xs text-slate-500 dark:text-slate-500">{row.path}</code>
              </li>
            ))}
          </ul>
        </section>

        {/* Section 5: Verification commands */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            5. 외부 재현 명령
          </h2>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            동일한 결과를 직접 재현하실 수 있습니다.
          </p>
          <div className="space-y-3">
            {VERIFICATION_COMMANDS.map((row) => (
              <div
                key={row.purpose}
                className="rounded border border-slate-200 bg-slate-900 p-4 dark:border-slate-800"
              >
                <p className="mb-2 text-xs uppercase tracking-wide text-slate-400">
                  {row.purpose}
                </p>
                <code className="block whitespace-pre-wrap break-all text-sm text-emerald-300">
                  {row.command}
                </code>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-white p-8 text-center dark:border-cyan-900 dark:from-cyan-950/40 dark:to-slate-900">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
            검증 가능한 SAST를 직접 사용해 보세요
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            마케팅 카피가 아니라 재현 가능한 수치를 기반으로 의사결정 하시기 바랍니다.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/scan"
              className="rounded-lg bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-cyan-700"
            >
              무료 스캔 시작
            </Link>
            <Link
              href="/getting-started"
              className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              5분 가이드
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
