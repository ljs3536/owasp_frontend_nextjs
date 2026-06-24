'use client'

import { useState } from 'react'

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      question: '현재 공개 가능한 검증 수치는 무엇인가요?',
      answer: '외부에 공개 가능한 기준은 integrity-clean hold-out generic-only 12/15 PASS와 2026-Q2 blind corpus 2/12 PASS입니다. 단, 12/15에 포함된 weak_random은 positive sample N=1이므로 통계적으로 강한 claim으로 쓰지 않습니다. signature-enabled 15/15 수치는 내부 재현 전용이며 외부 주장에 사용하지 않습니다. OWASP Java Benchmark 11/11은 합성 벤치마크 참고 수치로만 구분해 표시합니다.',
    },
    {
      question: '어떤 언어와 프레임워크를 지원하나요?',
      answer: '현재는 Python과 JavaScript/TypeScript를 우선 지원합니다. 언어/프레임워크 지원 범위는 분석기(룰) 단위로 확장되며, 근거(SoT/테스트)가 확보된 항목부터 순차적으로 추가합니다.',
    },
    {
      question: 'CI/CD 파이프라인에 어떻게 통합하나요?',
      answer: 'API/CLI 기반으로 GitHub Actions, GitLab CI, Bitbucket Pipelines 등에서 자동 스캔을 구성할 수 있습니다. 예제 파이프라인 문서를 제공하며, 조직 환경(망분리/온프레미스/권한 모델)에 맞춘 구성이 가능합니다.',
    },
    {
      question: '소스 코드가 외부로 전송되나요?',
      answer: 'SaaS 모드에서는 스캔을 위해 코드가 서버로 전송됩니다. 소스 비업로드가 필요한 경우 온프레미스(망분리 포함) 배포를 지원합니다. 또한 LLM은 기본값이 로컬이며, 원격 LLM은 명시적 동의(allow_remote_llm) 없이는 사용되지 않습니다.',
    },
    {
      question: '기존 SAST 도구에서 마이그레이션할 수 있나요?',
      answer: 'SARIF/JSON 등 표준 출력으로 기존 도구와 병행 운영하거나, 리포트 포맷을 맞춰 점진적으로 전환할 수 있습니다. 조직별 규칙/워크플로우 이관은 PoC 범위에서 지원합니다.',
    },
    {
      question: '무료 체험은 어떻게 하나요?',
      answer: 'SaaS 모드에서 회원가입 시 trial 플랜(14일)이 자동 부여됩니다. 온프레미스는 내부 PoC/평가 환경으로 설치해 검증할 수 있습니다.',
    },
    {
      question: '커스텀 규칙을 추가할 수 있나요?',
      answer: '현재는 내장 분석기(32개) 중심으로 제공하며, 조직 특화 룰/정책 룰은 요청 기반으로 확장합니다.',
    },
    {
      question: '기술 지원은 어떻게 받나요?',
      answer: 'Starter 플랜은 이메일 지원, Professional 플랜은 우선 지원(24시간 내 응답)을 제공합니다. Enterprise 플랜은 전담 성공 매니저와 SLA가 보장됩니다.',
    },
  ]

  return (
    <section id="faq" className="py-20 lg:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-brand-600 dark:text-brand-400 font-semibold text-sm uppercase tracking-wider mb-4">
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            자주 묻는 질문
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            궁금한 점이 있으시면 언제든 문의해주세요.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <span className="font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                </span>
                <svg
                  className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <div className="px-6 pb-5 text-slate-600 dark:text-slate-400 leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center p-8 bg-slate-100 dark:bg-slate-800 rounded-2xl">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            더 궁금한 점이 있으신가요?
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            전문 상담원이 답변해드립니다.
          </p>
          <a href="#contact" className="btn-secondary inline-flex items-center gap-2">
            문의하기
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
