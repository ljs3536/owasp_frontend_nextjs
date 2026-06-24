'use client'

import { ScanResult, Issue } from './types'
import LLMExplanation from './LLMExplanation'

interface ResultsPanelProps {
  result: ScanResult | null
  error: string | null
  isScanning: boolean
}

function SeverityBadge({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    CRITICAL: 'bg-red-600 text-white',
    HIGH: 'bg-orange-500 text-white',
    MEDIUM: 'bg-yellow-500 text-black',
    LOW: 'bg-blue-500 text-white',
    INFO: 'bg-gray-500 text-white',
  }

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[severity] || colors.INFO}`}>
      {severity}
    </span>
  )
}

const formatIssueType = (rawType: string): string => {
  if (rawType === 'Argument Injection') {
    return 'Command Injection (Argument)'
  }
  return rawType.replace('_', ' ')
}

function IssueCard({ issue }: { issue: Issue }) {
  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
      {/* Static Analysis Result - Primary */}
      <div className="mb-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-500 mb-2">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          정적 분석 결과
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <SeverityBadge severity={issue.severity} />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {formatIssueType(issue.type).toUpperCase()}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {Math.round(issue.confidence * 100)}% confidence
          </span>
        </div>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
        {issue.message}
      </p>

      <div className="flex flex-wrap gap-3 text-xs">
        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {issue.file}:{issue.line}
        </span>
        {issue.cwe && (
          <a
            href={`https://cwe.mitre.org/data/definitions/${issue.cwe.replace('CWE-', '')}.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-600 dark:text-cyan-400 hover:underline"
          >
            {issue.cwe}
          </a>
        )}
        {issue.owasp && (
          <span className="text-purple-600 dark:text-purple-400">
            {issue.owasp}
          </span>
        )}
      </div>

      {/* LLM Explanation - Supplementary */}
      <LLMExplanation
        vulnerabilityType={formatIssueType(issue.type)}
        cweId={issue.cwe || 'CWE-Unknown'}
        severity={issue.severity}
        filePath={issue.file}
        lineNumber={issue.line}
        codeSnippet={issue.code_snippet}
        language={issue.language || 'python'}
      />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="h-[500px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
      <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
      <p className="text-lg font-medium mb-1">코드를 스캔해보세요</p>
      <p className="text-sm">왼쪽 에디터에 코드를 입력하고 &quot;보안 스캔&quot; 버튼을 클릭하세요</p>
    </div>
  )
}

function ScanningState() {
  return (
    <div className="h-[500px] flex flex-col items-center justify-center">
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-cyan-200 dark:border-cyan-900"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-500 animate-spin"></div>
      </div>
      <p className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-1">분석 중...</p>
      <p className="text-sm text-slate-500">코드의 보안 취약점을 검사하고 있습니다</p>
    </div>
  )
}

function NoIssuesState() {
  return (
    <div className="h-[500px] flex flex-col items-center justify-center text-green-600 dark:text-green-400">
      <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="text-lg font-medium mb-1">취약점이 발견되지 않았습니다</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">코드가 안전해 보입니다</p>
    </div>
  )
}

export default function ResultsPanel({ result, error, isScanning }: ResultsPanelProps) {
  if (isScanning) {
    return <ScanningState />
  }

  if (!result) {
    return <EmptyState />
  }

  if (result.issues_count === 0) {
    return <NoIssuesState />
  }

  return (
    <div className="h-[500px] overflow-y-auto p-4">
      {/* Summary */}
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(result.summary).map(([severity, count]) => (
          count > 0 && (
            <div key={severity} className="flex items-center gap-1.5 text-sm">
              <SeverityBadge severity={severity} />
              <span className="text-slate-600 dark:text-slate-400">{count}</span>
            </div>
          )
        ))}
      </div>

      {/* Error notice */}
      {error && (
        <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-700 dark:text-yellow-400">
            <strong>Demo Mode:</strong> API 연결 실패. 예시 결과를 표시합니다.
          </p>
        </div>
      )}

      {/* Issues list */}
      <div className="space-y-3">
        {result.issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </div>
    </div>
  )
}
