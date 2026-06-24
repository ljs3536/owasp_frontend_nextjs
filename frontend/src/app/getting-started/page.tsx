'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

interface Step {
  id: number
  title: string
  description: string
}

const STEPS: Step[] = [
  {
    id: 1,
    title: 'CLI 설치',
    description: '로컬 환경이나 CI에서 Security Scanner를 바로 실행할 수 있도록 준비합니다.',
  },
  {
    id: 2,
    title: '첫 스캔 실행',
    description: '코드 붙여넣기, 파일 업로드, CLI 스캔 중 가장 쉬운 방식으로 첫 결과를 확인합니다.',
  },
  {
    id: 3,
    title: '결과 해석',
    description: '심각도, JSON/SARIF 출력, LLM 설명 옵션을 이해하고 팀에 공유할 수 있게 정리합니다.',
  },
  {
    id: 4,
    title: 'CI/CD 연동',
    description: 'GitHub Actions, GitLab CI, pre-commit에 연결해 자동 검사를 기본값으로 만듭니다.',
  },
]

function CodeBlock({
  code,
  id,
  copiedCommand,
  onCopy,
  language = 'bash',
}: {
  code: string
  id: string
  copiedCommand: string | null
  onCopy: (value: string, id: string) => void
  language?: string
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
        <span className="text-xs uppercase tracking-[0.2em] text-slate-400">{language}</span>
        <button
          type="button"
          onClick={() => onCopy(code, id)}
          className="text-xs font-medium text-slate-300 transition-colors hover:text-white"
        >
          {copiedCommand === id ? '복사됨' : '복사'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-6 text-cyan-200">
        <code>{code}</code>
      </pre>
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
      className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-cyan-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
    >
      <p className="font-semibold text-slate-900 dark:text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
    </Link>
  )
}

export default function GettingStartedPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [currentStep, setCurrentStep] = useState(1)
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null)

  const current = STEPS[currentStep - 1]

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedCommand(id)
      setTimeout(() => setCopiedCommand(null), 2000)
    } catch {
      setCopiedCommand(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-16 lg:pt-20 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-cyan-600 transition-colors hover:text-cyan-700">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-slate-900 dark:text-white">시작 가이드</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Security Scanner를 처음 연결하는 순서입니다.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href="/onboarding"
              className="rounded-xl border border-cyan-300 bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-700 transition-colors hover:border-cyan-400 hover:text-cyan-900"
            >
              온보딩 체크리스트
            </Link>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
              >
                대시보드
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">
                Quick Start
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
                설치, 첫 스캔, 결과 해석, 자동화까지 한 화면에서 정리합니다
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                브라우저 스캔부터 CLI 업로드, 팀 운영, CI 연동까지 가장 많이 쓰는 경로만 먼저 안내합니다.
                상세한 권한 설정이나 팀 운영은 온보딩 체크리스트와 설정 화면에서 이어서 마무리하면 됩니다.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <QuickLink href="/scan" title="브라우저에서 바로 스캔" description="코드 붙여넣기나 파일 업로드로 첫 결과를 가장 빠르게 확인합니다." />
              <QuickLink href="/settings?tab=api-keys" title="API 키 발급" description="CLI와 Runner에서 업로드할 때 필요한 키를 생성합니다." />
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{current.title}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{current.description}</p>
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {currentStep} / {STEPS.length}
            </div>
          </div>

          <div className="mb-8 flex items-center justify-between gap-2">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(step.id)}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    currentStep === step.id
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {step.id}
                </button>
                {index < STEPS.length - 1 && <div className="h-1 flex-1 rounded-full bg-slate-200 dark:bg-slate-800" />}
              </div>
            ))}
          </div>

          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">1. 패키지 설치</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Python 3.11 기준으로 가장 간단한 설치 경로입니다. 운영 환경에서는 가상환경을 권장합니다.
                </p>
                <CodeBlock code={`pip install "securityscanner[server]"`} id="pip-install" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">2. 설치 확인</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  버전과 엔트리포인트가 정상적으로 잡혔는지 먼저 확인합니다.
                </p>
                <CodeBlock code="securityscanner --version" id="version-check" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900 dark:border-blue-900/40 dark:bg-blue-950/40 dark:text-blue-200">
                <p className="font-semibold">권장 설정</p>
                <p className="mt-2">
                  로컬 개발에서는 가상환경을 사용하고, CI 환경에서는 고정 버전 설치와 캐시 전략을 함께 두는 편이 안정적입니다.
                </p>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">브라우저에서 가장 빠르게 확인</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  서버 경로 접근 제약이 있으면 브라우저의 코드 붙여넣기나 파일 업로드가 가장 빠른 시작점입니다.
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  <QuickLink href="/scan" title="코드 붙여넣기" description="짧은 재현 코드를 넣고 취약점이 실제로 잡히는지 바로 확인합니다." />
                  <QuickLink href="/scan" title="파일 업로드" description="로컬 파일이나 ZIP을 올려서 결과와 HTML 리포트를 바로 확인합니다." />
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">CLI 예시</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  로컬 프로젝트를 직접 검사할 때는 아래 명령부터 시작하면 됩니다.
                </p>
                <div className="space-y-4">
                  <CodeBlock code="securityscanner scan app.py" id="scan-file" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
                  <CodeBlock code="securityscanner scan ./src --recursive" id="scan-dir" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
                  <CodeBlock code="securityscanner scan ./src --analyzers sqli,xss,command_injection" id="scan-specific" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-semibold">실행 위치 주의</p>
                <p className="mt-2">
                  경로 스캔은 백엔드 서버가 실제로 접근 가능한 경로만 검사합니다. 다른 PC의 로컬 드라이브를 브라우저에서 직접 지정한 경우에는 파일 업로드를 사용해야 합니다.
                </p>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">결과 파일로 내보내기</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  JSON, HTML, SBOM, SARIF를 상황에 따라 다르게 씁니다. 운영 공유는 HTML/JSON, 코드 플랫폼 연동은 SARIF가 일반적입니다.
                </p>
                <CodeBlock code="securityscanner scan ./src --format json --output results.json" id="output-json" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">심각도 해석 기준</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SeverityCard level="CRITICAL" description="즉시 수정이 필요한 수준입니다. 서비스 전체 영향이나 대규모 데이터 노출 위험이 포함됩니다." tone="red" />
                  <SeverityCard level="HIGH" description="우선순위를 높게 두고 수정해야 합니다. 인증 우회, 원격 코드 실행, 민감정보 노출과 같은 영향이 여기에 들어갑니다." tone="orange" />
                  <SeverityCard level="MEDIUM" description="기능 배포 전에 정리할 항목입니다. 운영 환경에서 영향이 커질 수 있는 취약점이 여기에 포함됩니다." tone="yellow" />
                  <SeverityCard level="LOW" description="즉시 사고로 이어지진 않지만, 보안 기준과 하드닝 관점에서 정리해야 하는 항목입니다." tone="blue" />
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">LLM 설명 옵션</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  로컬 LLM이 연결돼 있으면 취약점 설명과 완화 방향을 추가로 확인할 수 있습니다. 분석 결과 자체와 분리해 보조 설명으로만 사용하는 것이 안전합니다.
                </p>
                <CodeBlock code="securityscanner scan ./src --explain" id="llm-explain" copiedCommand={copiedCommand} onCopy={copyToClipboard} />
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">GitHub Actions</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  pull request마다 자동으로 검사하고 SARIF를 업로드하는 가장 기본적인 예시입니다.
                </p>
                <CodeBlock
                  id="github-actions"
                  language="yaml"
                  copiedCommand={copiedCommand}
                  onCopy={copyToClipboard}
                  code={`name: Security Scan
on: [push, pull_request]

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: pip install "securityscanner[server]"
      - run: securityscanner scan ./src --format sarif --output results.sarif
      - uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: results.sarif`}
                />
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">GitLab CI</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  GitLab에서는 JSON 결과를 SAST report artifact로 남기면 파이프라인 화면에서 바로 볼 수 있습니다.
                </p>
                <CodeBlock
                  id="gitlab-ci"
                  language="yaml"
                  copiedCommand={copiedCommand}
                  onCopy={copyToClipboard}
                  code={`security-scan:
  image: python:3.11
  stage: test
  script:
    - pip install "securityscanner[server]"
    - securityscanner scan ./src --format json --output gl-sast-report.json
  artifacts:
    reports:
      sast: gl-sast-report.json`}
                />
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">pre-commit</h3>
                <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  저장소에 push되기 전에 로컬에서 빠르게 한 번 더 걸러내고 싶다면 pre-commit 훅이 가장 단순합니다.
                </p>
                <CodeBlock
                  id="pre-commit"
                  language="yaml"
                  copiedCommand={copiedCommand}
                  onCopy={copyToClipboard}
                  code={`repos:
  - repo: local
    hooks:
      - id: security-scan
        name: Security Scanner
        entry: securityscanner scan
        language: system
        types: [python]
        pass_filenames: true`}
                />
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-200">
                <p className="font-semibold">권장 운영 방식</p>
                <p className="mt-2">
                  브라우저/CLI에서 첫 결과를 확인한 뒤, 팀에서는 CI에 붙여 자동 검사를 기본값으로 두는 흐름이 가장 안정적입니다.
                </p>
              </div>
            </div>
          )}
        </section>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            이전
          </button>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={() => setCurrentStep((prev) => Math.min(STEPS.length, prev + 1))}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cyan-700"
            >
              다음
            </button>
          ) : (
            <Link
              href={isAuthenticated ? '/onboarding' : '/'}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              {isAuthenticated ? '온보딩으로 돌아가기' : '시작하기'}
            </Link>
          )}
        </div>

        <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">바로 이어서 할 일</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <QuickLink href="/onboarding" title="온보딩 체크리스트" description="역할과 현재 상태에 맞춰 다음 작업을 추천받습니다." />
            <QuickLink href="/settings?tab=subscription" title="구독/요금제 확인" description="계정 사용량과 과금 상태를 먼저 점검합니다." />
            <QuickLink href="/dashboard" title="대시보드 이동" description="최근 결과, 팀 필터, SBOM 링크를 한곳에서 확인합니다." />
          </div>
        </section>
      </main>
    </div>
  )
}

function SeverityCard({
  level,
  description,
  tone,
}: {
  level: string
  description: string
  tone: 'red' | 'orange' | 'yellow' | 'blue'
}) {
  const styles =
    tone === 'red'
      ? 'border-red-200 bg-red-50 text-red-900'
      : tone === 'orange'
        ? 'border-orange-200 bg-orange-50 text-orange-900'
        : tone === 'yellow'
          ? 'border-yellow-200 bg-yellow-50 text-yellow-900'
          : 'border-blue-200 bg-blue-50 text-blue-900'

  const badgeStyles =
    tone === 'red'
      ? 'bg-red-600 text-white'
      : tone === 'orange'
        ? 'bg-orange-600 text-white'
        : tone === 'yellow'
          ? 'bg-yellow-500 text-slate-950'
          : 'bg-blue-600 text-white'

  return (
    <div className={`rounded-2xl border p-4 ${styles}`}>
      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyles}`}>
        {level}
      </span>
      <p className="mt-3 text-sm leading-6">{description}</p>
    </div>
  )
}
