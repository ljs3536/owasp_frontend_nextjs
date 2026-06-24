'use client'

import { useState, useEffect } from 'react'
import { fetchWithAuth } from '@/lib/api'

interface LLMExplanationProps {
  vulnerabilityType: string
  cweId: string
  severity: string
  filePath: string
  lineNumber: number
  codeSnippet?: string
  language?: string
}

interface LLMResponse {
  explanation: string
  source: 'llm' | 'fallback'
  is_fallback: boolean
  llm_status: string
  model?: string
  tokens_used?: number
  error?: string
}

interface LLMHealth {
  status: 'available' | 'degraded' | 'unavailable'
  response_time_ms?: number
  can_fallback: boolean
}

export default function LLMExplanation({
  vulnerabilityType,
  cweId,
  severity,
  filePath,
  lineNumber,
  codeSnippet,
  language = 'python'
}: LLMExplanationProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [explanation, setExplanation] = useState<LLMResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [llmHealth, setLlmHealth] = useState<LLMHealth | null>(null)

  // Check LLM health on component mount
  useEffect(() => {
    checkLLMHealth()
  }, [])

  const checkLLMHealth = async () => {
    try {
      const response = await fetchWithAuth('/api/v1/llm/health')
      if (response.ok) {
        const data = await response.json()
        setLlmHealth(data)
      }
    } catch (e) {
      setLlmHealth({ status: 'unavailable', can_fallback: true })
    }
  }

  const fetchExplanation = async () => {
    if (explanation || isLoading) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetchWithAuth('/api/v1/llm/explain', {
        method: 'POST',
        body: JSON.stringify({
          vulnerability_type: vulnerabilityType,
          cwe_id: cweId,
          severity: severity,
          file_path: filePath,
          line_number: lineNumber,
          code_snippet: codeSnippet,
          language: language,
          include_remediation: true
        })
      })

      if (!response.ok) {
        throw new Error('Failed to fetch explanation')
      }

      const data = await response.json()
      setExplanation({
        explanation: data.content,
        source: 'llm',
        is_fallback: false,
        llm_status: 'available',
        model: data.model,
        tokens_used: data.tokens_used
      })
    } catch (e) {
      // Use fallback explanation
      setExplanation(getFallbackExplanation())
      setError('AI 설명을 가져올 수 없습니다. 기본 가이드를 표시합니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const getFallbackExplanation = (): LLMResponse => {
    const fallbacks: Record<string, string> = {
      'SQL Injection': `**SQL Injection (${cweId})**

SQL Injection은 사용자 입력이 적절한 검증 없이 SQL 쿼리에 직접 포함될 때 발생합니다.

**위험성:**
- 데이터베이스 전체 내용 유출
- 데이터 수정/삭제
- 관리자 권한 탈취

**수정 방법:**
1. Parameterized Query 사용
2. ORM 프레임워크 활용
3. 입력값 검증 강화`,

      'Cross-Site Scripting': `**Cross-Site Scripting (${cweId})**

XSS는 신뢰할 수 없는 데이터가 웹 페이지에 적절한 검증 없이 포함될 때 발생합니다.

**위험성:**
- 세션 탈취
- 피싱 공격
- 악성 스크립트 실행

**수정 방법:**
1. 출력 시 HTML 이스케이프
2. Content Security Policy 설정
3. DOMPurify 등 sanitization 라이브러리 사용`,

      'default': `**${vulnerabilityType} (${cweId})**

보안 취약점이 발견되었습니다. 해당 코드를 검토하고 적절한 보안 조치를 적용해주세요.

**권장 조치:**
1. OWASP 가이드라인 참조
2. 입력값 검증 및 출력값 인코딩
3. 보안 팀 상담`
    }

    const key = Object.keys(fallbacks).find(k =>
      vulnerabilityType.toLowerCase().includes(k.toLowerCase())
    ) || 'default'

    return {
      explanation: fallbacks[key],
      source: 'fallback',
      is_fallback: true,
      llm_status: 'unavailable'
    }
  }

  const handleToggle = () => {
    if (!isExpanded && !explanation) {
      fetchExplanation()
    }
    setIsExpanded(!isExpanded)
  }

  // Extract TL;DR from explanation (first paragraph or first 150 chars)
  const getTLDR = (text: string): string => {
    const firstParagraph = text.split('\n\n')[0]
    if (firstParagraph.length <= 200) return firstParagraph
    return firstParagraph.substring(0, 197) + '...'
  }

  return (
    <div className="mt-3 border-t border-slate-200 dark:border-slate-700 pt-3">
      {/* Header with toggle */}
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between text-left group"
      >
        <div className="flex items-center gap-2">
          <svg
            className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
            AI 설명 보기
          </span>
          {llmHealth && (
            <span className={`text-xs px-1.5 py-0.5 rounded ${
              llmHealth.status === 'available'
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : llmHealth.status === 'degraded'
                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}>
              {llmHealth.status === 'available' ? 'AI 활성' :
               llmHealth.status === 'degraded' ? 'AI 느림' : '기본 가이드'}
            </span>
          )}
        </div>

        {explanation?.is_fallback && (
          <span className="text-xs text-slate-500 dark:text-slate-500">
            정적 가이드
          </span>
        )}
      </button>

      {/* Content */}
      {isExpanded && (
        <div className="mt-3 space-y-3">
          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
              <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  AI가 취약점을 분석하고 있습니다...
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                  약 30-60초 소요될 수 있습니다
                </p>
              </div>
            </div>
          )}

          {/* Error notice */}
          {error && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-xs text-yellow-700 dark:text-yellow-400">
                {error}
              </p>
            </div>
          )}

          {/* Explanation content */}
          {explanation && !isLoading && (
            <div className="space-y-3">
              {/* Source indicator */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {explanation.is_fallback ? (
                    <>
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs text-slate-500">정적 보안 가이드</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <span className="text-xs text-cyan-600 dark:text-cyan-400">
                        AI 분석 ({explanation.model})
                      </span>
                    </>
                  )}
                </div>
                {explanation.tokens_used && (
                  <span className="text-xs text-slate-400">
                    {explanation.tokens_used} tokens
                  </span>
                )}
              </div>

              {/* Explanation text */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <div
                    className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{
                      __html: formatMarkdown(explanation.explanation)
                    }}
                  />
                </div>
              </div>
              {/*
                Security note: formatMarkdown escapes all HTML before applying
                a whitelist of markdown tags (strong/h3/h4/li/code/br/p). Never
                pass untrusted HTML directly to dangerouslySetInnerHTML.
              */}

              {/* Disclaimer */}
              <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                * AI 설명은 참고용이며, 정적 분석 결과가 1차 진단 기준입니다.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Escape all HTML special characters, then apply a small whitelist of
// markdown tags. Prevents XSS when rendering LLM-generated content
// (which may contain prompt-injected HTML) via dangerouslySetInnerHTML.
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatMarkdown(text: string): string {
  const safe = escapeHtml(text ?? '')
  return safe
    // Bold **x**
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    // Headers ### / ##
    .replace(/^### (.+)$/gm, '<h4 class="font-semibold mt-3 mb-1">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 class="font-semibold mt-4 mb-2 text-base">$1</h3>')
    // Unordered list
    .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
    // Ordered list (digit index is already HTML-safe via escapeHtml)
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4"><span class="text-cyan-600 dark:text-cyan-400">$1.</span> $2</li>')
    // Inline code `x`
    .replace(/`([^`\n]+)`/g, '<code class="bg-slate-200 dark:bg-slate-700 px-1 rounded text-xs">$1</code>')
    // Paragraph / line breaks (operate on escaped text so no new tags can be injected)
    .replace(/\n\n/g, '</p><p class="mt-2">')
    .replace(/\n/g, '<br/>')
}
