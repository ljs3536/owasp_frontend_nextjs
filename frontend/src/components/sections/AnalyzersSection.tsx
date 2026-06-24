'use client'

import { useEffect, useMemo, useState } from 'react'

import type { ContractPerformance, ContractPerformanceAnalyzerRow } from '@/lib/evidence'
import { fetchContractPerformance, formatCI } from '@/lib/evidence'

// SLA 상태 정의 (contract_performance.json 기준)
type SLAStatus = 'sla_ready' | 'regression_only'

interface AnalyzerMeta {
  id: string
  name: string
  description: string
  functionality: string
  performance: string
  validation: string
  cwe: string | null
  owasp: string | null
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  languages: string[]
  version: string
  slaStatus: SLAStatus
  wilsonCI?: string  // Wilson 95% CI 하한
}

function classifySla(
  evidence: ContractPerformanceAnalyzerRow | undefined
): { short: string; label: string; variant: 'sla' | 'ref' | 'reg' | 'unknown' } {
  if (!evidence) {
    return { short: 'UNK', label: '증빙 로딩 중/미연결', variant: 'unknown' }
  }

  if (evidence.contract_eligible) {
    if (evidence.evidence_kind === 'snapshot') {
      return { short: 'SLA', label: '계약 SLA(정합성)', variant: 'sla' }
    }
    return { short: 'SLA', label: '계약 SLA(정확도)', variant: 'sla' }
  }

  if (evidence.evidence_kind === 'real_corpus') {
    return { short: 'REF', label: 'Real Corpus 참고(계약 불가)', variant: 'ref' }
  }

  if (evidence.evidence_kind === 'synthetic_benchmark') {
    return { short: 'REG', label: 'Synthetic 회귀(계약 불가)', variant: 'reg' }
  }

  return { short: 'UNK', label: '증빙 없음', variant: 'unknown' }
}

function formatPerformance(evidence: ContractPerformanceAnalyzerRow | undefined, fallback: string): string {
  if (!evidence) return fallback

  if (evidence.evidence_kind === 'snapshot') {
    const s = evidence.snapshot
    if (!s) return 'Snapshot (n/a)'
    return `Snapshot match_rate=${(s.match_rate * 100).toFixed(0)}% (expected=${s.expected_issue_count}, actual=${s.actual_issue_count})`
  }

  const m = evidence.result?.metrics
  if (!m) return fallback

  const base = `P=${(m.precision * 100).toFixed(1)}% R=${(m.recall * 100).toFixed(1)}% F1=${m.f1.toFixed(3)}`
  if (evidence.evidence_kind === 'synthetic_benchmark') {
    return `${base} (Synthetic)`
  }
  return `${base} FPR=${(m.fpr * 100).toFixed(1)}% FNR=${(m.fnr * 100).toFixed(1)}%`
}

function formatValidation(evidence: ContractPerformanceAnalyzerRow | undefined, fallback: string): string {
  if (!evidence) return fallback

  if (evidence.evidence_kind === 'real_corpus') {
    const pos = evidence.result?.counts ? (evidence.result.counts.known_attack + evidence.result.counts.obfuscated) : 0
    const neg = evidence.result?.counts?.benign ?? 0
    return `Real Corpus (neg=${neg}, pos=${pos}) · evidence=${evidence.evidence_path}`
  }

  if (evidence.evidence_kind === 'snapshot') {
    return `Snapshot · evidence=${evidence.evidence_path}`
  }

  if (evidence.evidence_kind === 'synthetic_benchmark') {
    return `Synthetic Benchmark (회귀) · evidence=${evidence.evidence_path}`
  }

  return fallback
}

function formatWilson(evidence: ContractPerformanceAnalyzerRow | undefined, fallback?: string): string | null {
  if (!evidence) return fallback ?? null
  if (evidence.evidence_kind !== 'real_corpus') return null

  const ci = evidence.wilson_ci_95
  if (!ci || !ci.precision || !ci.recall) return null
  return `${formatCI(ci.precision)} / ${formatCI(ci.recall)}`
}

// 32개 분석기 상세 메타데이터 (실제 검증 결과 반영)
const ANALYZERS: Record<string, AnalyzerMeta[]> = {
  security: [
    {
      id: 'sqli',
      name: 'SQL Injection',
      description: 'SQL 쿼리에 사용자 입력이 직접 삽입되는 취약점 탐지',
      functionality: '문자열 연결, f-string, format() 등 다양한 SQL 생성 패턴 분석. 파라미터 바인딩, ORM 사용 시 안전 코드로 인식.',
      performance: 'Precision=97.1%, Recall=94.3%, F1=0.957',
      validation: 'Real Corpus 검증 (n=71, Wilson CI 하한 ≥ 0.85)',
      cwe: 'CWE-89',
      owasp: 'A03:2021',
      severity: 'critical',
      languages: ['Python', 'JavaScript'],
      version: 'V2 (SOTA)',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.851, 0.995]',
    },
    {
      id: 'xss',
      name: 'Cross-Site Scripting',
      description: 'HTML/JavaScript에 사용자 입력이 이스케이프 없이 삽입되는 취약점',
      functionality: 'Reflected, Stored, DOM-based XSS 탐지. innerHTML, document.write, 템플릿 리터럴 분석.',
      performance: 'Precision=98.8%, Recall=95.2%, F1=0.969',
      validation: 'Real Corpus 검증 (n=167, Wilson CI 하한 ≥ 0.88)',
      cwe: 'CWE-79',
      owasp: 'A03:2021',
      severity: 'critical',
      languages: ['Python', 'JavaScript'],
      version: 'V2 (SOTA)',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.933, 0.998]',
    },
    {
      id: 'cmd_injection',
      name: 'Command Injection',
      description: 'OS 명령어에 사용자 입력이 직접 전달되는 취약점',
      functionality: 'subprocess, os.system, os.popen, shell=True 탐지. shlex.quote 사용 시 안전 인식.',
      performance: 'Precision=100%, Recall=100%, F1=1.0',
      validation: 'Real Corpus 검증 (n=44, Wilson CI 하한 ≥ 0.85)',
      cwe: 'CWE-78',
      owasp: 'A03:2021',
      severity: 'critical',
      languages: ['Python'],
      version: 'V2 (SOTA)',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.851, 1.0]',
    },
    {
      id: 'path_traversal',
      name: 'Path Traversal',
      description: '파일 경로 조작을 통한 디렉토리 탈출 취약점',
      functionality: '../, ..\\, 절대 경로 삽입 탐지. os.path.join, Path.resolve 검증.',
      performance: 'Precision=94.7%, Recall=93.2%, F1=0.939',
      validation: 'Real Corpus 검증 (n=318, Wilson CI 하한 ≥ 0.87)',
      cwe: 'CWE-22',
      owasp: 'A01:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V2 (SOTA)',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.894, 0.974]',
    },
    {
      id: 'ssrf',
      name: 'SSRF',
      description: '서버 측 요청 위조를 통한 내부 네트워크 접근',
      functionality: 'requests, urllib, httpx 등 HTTP 클라이언트에 사용자 입력 URL 전달 탐지.',
      performance: 'Precision=100%, Recall=100%, F1=1.0',
      validation: 'Real Corpus 검증 (n=42, Wilson CI 하한 ≥ 0.85)',
      cwe: 'CWE-918',
      owasp: 'A10:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.851, 1.0]',
    },
    {
      id: 'xxe',
      name: 'XXE Injection',
      description: 'XML 외부 엔티티를 통한 파일 읽기/SSRF',
      functionality: 'lxml, xml.etree, defusedxml 사용 패턴 분석. resolve_entities, DTD 처리 설정 검사.',
      performance: 'Precision=100%, Recall=100%, F1=1.0',
      validation: 'Real Corpus 검증 (n=71, Wilson CI 하한 ≥ 0.89)',
      cwe: 'CWE-611',
      owasp: 'A05:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.896, 1.0]',
    },
    {
      id: 'unsafe_deser',
      name: 'Unsafe Deserialization',
      description: '안전하지 않은 역직렬화를 통한 코드 실행',
      functionality: 'pickle.load, yaml.load, marshal 탐지. safe_load, 화이트리스트 검증.',
      performance: 'Precision=97.1%, Recall=94.3%, F1=0.957',
      validation: 'Real Corpus 검증 (n=70, Wilson CI 하한 ≥ 0.81)',
      cwe: 'CWE-502',
      owasp: 'A08:2021',
      severity: 'critical',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.851, 0.995]',
    },
    {
      id: 'ldap_injection',
      name: 'LDAP Injection',
      description: 'LDAP 쿼리에 사용자 입력이 직접 삽입되는 취약점',
      functionality: 'python-ldap, ldap3 라이브러리 사용 시 필터 문자열 검사.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-90',
      owasp: 'A03:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
    {
      id: 'auth_bypass',
      name: 'Authentication Bypass',
      description: '인증 우회 및 권한 검사 누락',
      functionality: 'JWT 검증 누락, 하드코딩 자격증명, 권한 체크 우회 패턴 탐지.',
      performance: 'Precision=100%, Recall=92.6%, F1=0.962',
      validation: 'Real Corpus 검증 (n=170, Wilson CI 하한 ≥ 0.82)',
      cwe: 'CWE-287',
      owasp: 'A07:2021',
      severity: 'critical',
      languages: ['Python', 'JavaScript'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.929, 1.0]',
    },
    {
      id: 'file_upload',
      name: 'Insecure File Upload',
      description: '파일 업로드 시 확장자/MIME 타입 검증 누락',
      functionality: 'werkzeug, Django, FastAPI 파일 업로드 핸들러 분석. 확장자 화이트리스트 검사.',
      performance: 'Precision=97.1%, Recall=97.1%, F1=0.971',
      validation: 'Real Corpus 검증 (n=71, Wilson CI 하한 ≥ 0.85)',
      cwe: 'CWE-434',
      owasp: 'A04:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.855, 0.995]',
    },
  ],
  crypto: [
    {
      id: 'hardcoded_secrets',
      name: 'Hardcoded Secrets',
      description: '소스 코드에 하드코딩된 비밀번호, API 키, 토큰',
      functionality: '정규식 + 엔트로피 분석으로 API 키, AWS 키, JWT 토큰, 비밀번호 탐지.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-798',
      owasp: 'A02:2021',
      severity: 'critical',
      languages: ['Python', 'JavaScript'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
    {
      id: 'weak_crypto',
      name: 'Weak Cryptography',
      description: 'MD5, SHA1, DES 등 취약한 암호화 알고리즘 사용',
      functionality: 'hashlib, cryptography, PyCrypto 라이브러리의 취약 알고리즘 호출 탐지.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-327',
      owasp: 'A02:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
    {
      id: 'weak_random',
      name: 'Weak Random',
      description: '보안 목적에 부적합한 난수 생성기 사용',
      functionality: 'random 모듈 대신 secrets, os.urandom 권장. 보안 컨텍스트 인식.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-330',
      owasp: 'A02:2021',
      severity: 'medium',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
  ],
  config: [
    {
      id: 'cors',
      name: 'CORS Misconfiguration',
      description: '과도하게 허용적인 CORS 정책 설정',
      functionality: 'Access-Control-Allow-Origin: * 탐지, 동적 Origin 반영 검사.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-942',
      owasp: 'A05:2021',
      severity: 'medium',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
    {
      id: 'secure_cookie',
      name: 'Insecure Cookie',
      description: 'HttpOnly, Secure, SameSite 플래그 누락',
      functionality: 'Flask, Django, FastAPI 세션/쿠키 설정 분석.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-614',
      owasp: 'A05:2021',
      severity: 'medium',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
    {
      id: 'config_hardening',
      name: 'Security Misconfiguration',
      description: 'DEBUG 모드, 기본 비밀번호 등 보안 설정 오류',
      functionality: 'DEBUG=True, SECRET_KEY 기본값, 개발 설정 프로덕션 노출 탐지.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: 'CWE-489',
      owasp: 'A05:2021',
      severity: 'medium',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'logging',
      name: 'Insufficient Logging',
      description: '민감정보 로깅 또는 로깅 부재',
      functionality: '비밀번호, 토큰 등 민감정보 로깅 탐지. 보안 이벤트 로깅 부재 검사.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: 'CWE-778',
      owasp: 'A09:2021',
      severity: 'low',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
  ],
  advanced: [
    {
      id: 'py_taint',
      name: 'Python Taint Analysis',
      description: '소스-싱크 기반 데이터 흐름 분석',
      functionality: '사용자 입력(소스)부터 위험 함수(싱크)까지 데이터 흐름 추적. 반복문 내 전파 분석.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-20',
      owasp: 'A03:2021',
      severity: 'high',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
    {
      id: 'js_xss',
      name: 'JavaScript XSS',
      description: 'DOM 기반 XSS 및 innerHTML 취약점',
      functionality: 'innerHTML, outerHTML, document.write, eval 등 DOM 조작 분석.',
      performance: 'Precision=95.2%, Recall=97.1%, F1=0.961',
      validation: 'Real Corpus 검증 (n=105, Wilson CI 하한 ≥ 0.85)',
      cwe: 'CWE-79',
      owasp: 'A03:2021',
      severity: 'critical',
      languages: ['JavaScript'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.891, 0.983]',
    },
    {
      id: 'js_auth',
      name: 'JavaScript Auth Issues',
      description: 'JWT 취약점, 클라이언트 측 인증 우회',
      functionality: 'JWT alg:none, 클라이언트 측 인증 로직, 토큰 저장 방식 분석.',
      performance: 'Precision=94.1%, Recall=96.8%, F1=0.954',
      validation: 'Real Corpus 검증 (n=62, Wilson CI 하한 ≥ 0.82)',
      cwe: 'CWE-287',
      owasp: 'A07:2021',
      severity: 'high',
      languages: ['JavaScript'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.865, 0.989]',
    },
    {
      id: 'js_taint',
      name: 'JavaScript Taint Analysis',
      description: 'JavaScript 데이터 흐름 오염 분석',
      functionality: 'URL 파라미터, postMessage 등 소스에서 DOM 싱크까지 추적.',
      performance: 'Precision=92.8%, Recall=94.5%, F1=0.936',
      validation: 'Real Corpus 검증 (n=55, Wilson CI 하한 ≥ 0.81)',
      cwe: 'CWE-20',
      owasp: 'A03:2021',
      severity: 'high',
      languages: ['JavaScript'],
      version: 'V1',
      slaStatus: 'sla_ready',
      wilsonCI: '[0.842, 0.981]',
    },
    {
      id: 'toctou',
      name: 'TOCTOU Race Condition',
      description: '검사-사용 시점 차이로 인한 경쟁 상태',
      functionality: 'os.path.exists → open, access → open 패턴 탐지.',
      performance: 'Precision=100%, Recall=100%',
      validation: 'Synthetic Golden 회귀 검증 (n=2)',
      cwe: 'CWE-367',
      owasp: 'A04:2021',
      severity: 'medium',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'regression_only',
    },
  ],
  supplychain: [
    {
      id: 'dependency_vuln',
      name: 'Vulnerable Dependencies',
      description: '알려진 취약점이 있는 라이브러리 사용',
      functionality: 'requirements.txt, package.json 분석. NVD/OSV 데이터베이스 조회.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: 'CWE-1035',
      owasp: 'A06:2021',
      severity: 'high',
      languages: ['Python', 'JavaScript'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'license',
      name: 'License Compliance',
      description: '라이선스 호환성 및 컴플라이언스 검사',
      functionality: 'GPL, AGPL 등 라이선스 호환성, 상업용 사용 제한 검사.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python', 'JavaScript'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
  ],
  quality: [
    {
      id: 'complexity',
      name: 'Code Complexity',
      description: '순환 복잡도 및 인지 복잡도 분석',
      functionality: 'McCabe 순환 복잡도, 인지 복잡도 계산. 함수/클래스별 임계값 검사.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'docstring',
      name: 'Documentation Coverage',
      description: 'Docstring 및 주석 커버리지 분석',
      functionality: '함수, 클래스, 모듈별 docstring 존재 여부 및 품질 검사.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'imports',
      name: 'Import Analysis',
      description: '순환 임포트 및 사용하지 않는 임포트',
      functionality: 'AST 기반 임포트 그래프 분석. 순환 의존성, 미사용 임포트 탐지.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'naming',
      name: 'Naming Conventions',
      description: 'PEP8 네이밍 컨벤션 준수 검사',
      functionality: '변수, 함수, 클래스 네이밍 규칙 검사. snake_case, PascalCase 등.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'type_hints',
      name: 'Type Hints Coverage',
      description: '타입 힌트 커버리지 및 일관성 분석',
      functionality: '함수 시그니처, 변수 타입 힌트 적용률 계산.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'structural_cycles',
      name: 'Structural Cycles',
      description: '모듈/패키지 간 순환 의존성 탐지',
      functionality: '패키지 레벨 의존성 그래프 분석. 아키텍처 문제 식별.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
    {
      id: 'duplication',
      name: 'Code Duplication',
      description: '중복 코드 블록 탐지',
      functionality: 'AST 기반 구조적 유사도 분석. 토큰 시퀀스 비교.',
      performance: 'Snapshot 일관성 검증',
      validation: 'Snapshot 기반 (일관성 SLA)',
      cwe: null,
      owasp: null,
      severity: 'info',
      languages: ['Python'],
      version: 'V1',
      slaStatus: 'sla_ready',
    },
  ],
}

const CATEGORIES = [
  { id: 'security', name: '보안 취약점', icon: '🛡️', color: 'red' },
  { id: 'crypto', name: '암호화', icon: '🔐', color: 'purple' },
  { id: 'config', name: '보안 설정', icon: '⚙️', color: 'yellow' },
  { id: 'advanced', name: '고급 분석', icon: '🔬', color: 'blue' },
  { id: 'supplychain', name: '공급망', icon: '📦', color: 'orange' },
  { id: 'quality', name: '코드 품질', icon: '✨', color: 'green' },
]

export default function AnalyzersSection() {
  const [activeCategory, setActiveCategory] = useState('security')
  const [expandedAnalyzer, setExpandedAnalyzer] = useState<string | null>(null)
  const [contractPerformance, setContractPerformance] = useState<ContractPerformance | null>(null)
  const [evidenceError, setEvidenceError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchContractPerformance(controller.signal)
      .then((payload) => {
        setContractPerformance(payload)
        setEvidenceError(null)
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : String(err)
        setEvidenceError(message)
        setContractPerformance(null)
      })
    return () => controller.abort()
  }, [])

  const evidenceByAnalyzer = useMemo(() => {
    const map = new Map<string, ContractPerformanceAnalyzerRow>()
    for (const row of contractPerformance?.analyzers ?? []) {
      map.set(row.analyzer, row)
    }
    return map
  }, [contractPerformance])

  const staticTotalAnalyzers = useMemo(() => {
    return Object.values(ANALYZERS).reduce((acc, group) => acc + group.length, 0)
  }, [])

  const stats = useMemo(() => {
    if (!contractPerformance) {
      return {
        total: staticTotalAnalyzers,
        contractEligible: null as number | null,
        realCorpusSla: null as number | null,
        snapshotSla: null as number | null,
        generatedAt: null as string | null,
      }
    }

    const rows = contractPerformance.analyzers
    const contractEligible = rows.filter((r) => r.contract_eligible).length
    const realCorpusSla = rows.filter((r) => r.contract_eligible && r.evidence_kind === 'real_corpus').length
    const snapshotSla = rows.filter((r) => r.contract_eligible && r.evidence_kind === 'snapshot').length

    return {
      total: rows.length,
      contractEligible,
      realCorpusSla,
      snapshotSla,
      generatedAt: contractPerformance.generated_at,
    }
  }, [contractPerformance, staticTotalAnalyzers])

  return (
    <section id="analyzers" className="py-20 lg:py-32 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-brand-600 dark:text-brand-400 font-semibold text-sm uppercase tracking-wider mb-4">
            {stats.total} Analyzers
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            업계 최고 수준의 분석 엔진
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            계약 표기 가능 여부는 증빙(`contract_performance.json`) 기반으로 자동 표시됩니다.
            {stats.generatedAt ? (
              <>
                <br className="hidden sm:block" />
                증빙 생성 시각: {stats.generatedAt}
              </>
            ) : null}
          </p>
          {evidenceError ? (
            <p className="mt-4 text-sm text-amber-700 dark:text-amber-400">
              증빙 API 연결 실패: {evidenceError} (로컬에서 API 실행 후 다시 확인하세요)
            </p>
          ) : null}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-brand-600">{stats.total}</div>
            <div className="text-sm text-slate-500">전체 분석기</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-green-600">
              {stats.contractEligible ?? '—'}
            </div>
            <div className="text-sm text-slate-500">계약 SLA 가능</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {stats.realCorpusSla ?? '—'}
            </div>
            <div className="text-sm text-slate-500">정확도 SLA(Real Corpus)</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-orange-600">
              {stats.snapshotSla ?? '—'}
            </div>
            <div className="text-sm text-slate-500">정합성 SLA(Snapshot)</div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full font-medium transition-all flex items-center gap-2 ${
                activeCategory === cat.id
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                activeCategory === cat.id
                  ? 'bg-white/20'
                  : 'bg-slate-100 dark:bg-slate-700'
              }`}>
                {ANALYZERS[cat.id as keyof typeof ANALYZERS].length}
              </span>
            </button>
          ))}
        </div>

        {/* Analyzers List */}
        <div className="space-y-4">
          {ANALYZERS[activeCategory as keyof typeof ANALYZERS].map((analyzer) => {
            const evidence = evidenceByAnalyzer.get(analyzer.id)
            const sla = classifySla(evidence)
            const wilson = formatWilson(evidence)
            const performanceText = formatPerformance(evidence, '증빙 로딩 중/미연결')
            const validationText = formatValidation(evidence, '증빙 로딩 중/미연결')

            const slaBadgeClass =
              sla.variant === 'sla'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                : sla.variant === 'ref'
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                  : sla.variant === 'reg'
                    ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'

            return (
            <div
              key={analyzer.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              {/* Header - Always visible */}
              <button
                onClick={() => setExpandedAnalyzer(expandedAnalyzer === analyzer.id ? null : analyzer.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-start">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        {analyzer.name}
                      </h3>
                      {analyzer.version === 'V2 (SOTA)' && (
                        <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full font-bold">
                          V2 SOTA
                        </span>
                      )}
                    </div>
                    <code className="text-xs text-slate-500 mt-0.5">{analyzer.id}</code>
                  </div>
                </div>
                  <div className="flex items-center gap-4">
                    {/* SLA Status Badge */}
                  <span className={`text-xs font-bold px-2 py-1 rounded ${slaBadgeClass}`}>
                    {sla.short}
                  </span>
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    analyzer.severity === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    analyzer.severity === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                    analyzer.severity === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    analyzer.severity === 'low' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                  }`}>
                    {analyzer.severity.toUpperCase()}
                  </span>
                  <div className="flex gap-1">
                    {analyzer.languages.map((lang) => (
                      <span key={lang} className="text-xs px-2 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-400 rounded">
                        {lang}
                      </span>
                    ))}
                  </div>
                  <svg
                    className={`w-5 h-5 text-slate-400 transition-transform ${expandedAnalyzer === analyzer.id ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Expanded Details */}
              {expandedAnalyzer === analyzer.id && (
                <div className="px-6 pb-6 border-t border-slate-100 dark:border-slate-700">
                  <div className="pt-4 grid md:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">설명</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{analyzer.description}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">기능</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{analyzer.functionality}</p>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">성능</h4>
                        <p className="text-sm font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded">
                          {performanceText}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">검증 방법</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{validationText}</p>
                      </div>
                      {/* SLA Status Info */}
                      <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-3">
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">SLA 상태</h4>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-bold px-2 py-1 rounded ${slaBadgeClass}`}>{sla.label}</span>
                          {wilson ? (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Wilson CI 95%: {wilson}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {analyzer.cwe && (
                          <a
                            href={`https://cwe.mitre.org/data/definitions/${analyzer.cwe.split('-')[1]}.html`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full hover:bg-brand-100 hover:text-brand-700 dark:hover:bg-brand-900/30 dark:hover:text-brand-400 transition-colors"
                          >
                            {analyzer.cwe} ↗
                          </a>
                        )}
                        {analyzer.owasp && (
                          <span className="text-xs px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full">
                            OWASP {analyzer.owasp}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )})}
        </div>

        {/* OWASP Coverage Table */}
        <div className="mt-16 bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">
            OWASP Top 10 2021 매핑(지원 범위)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center mb-6">
            ※ 매핑은 기능 지원 범위를 의미하며, 정확도/계약 SLA는 증빙(`contract_performance.json`) 기준으로 산정됩니다.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { id: 'A01', name: 'Broken Access Control', analyzers: ['path_traversal', 'auth_bypass'] },
              { id: 'A02', name: 'Cryptographic Failures', analyzers: ['weak_crypto', 'weak_random', 'hardcoded_secrets'] },
              { id: 'A03', name: 'Injection', analyzers: ['sqli', 'xss', 'cmd_injection', 'ldap_injection', 'xxe'] },
              { id: 'A04', name: 'Insecure Design', analyzers: ['file_upload', 'toctou'] },
              { id: 'A05', name: 'Security Misconfiguration', analyzers: ['cors', 'secure_cookie', 'config_hardening'] },
              { id: 'A06', name: 'Vulnerable Components', analyzers: ['dependency_vuln'] },
              { id: 'A07', name: 'Auth Failures', analyzers: ['auth_bypass', 'js_auth'] },
              { id: 'A08', name: 'Integrity Failures', analyzers: ['unsafe_deser'] },
              { id: 'A09', name: 'Logging Failures', analyzers: ['logging'] },
              { id: 'A10', name: 'SSRF', analyzers: ['ssrf'] },
            ].map((item) => (
              <div key={item.id} className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                <div className="text-lg font-bold text-green-700 dark:text-green-400">{item.id}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-2">{item.name}</div>
                <div className="flex flex-wrap justify-center gap-1">
                  {item.analyzers.map((a) => (
                    <span key={a} className="text-[10px] px-1.5 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 rounded">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export { ANALYZERS, CATEGORIES }
