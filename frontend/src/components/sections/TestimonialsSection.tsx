'use client'

export default function TestimonialsSection() {
  const evidenceItems = [
    {
      title: 'E2E 검증(Playwright)',
      description: 'SaaS/온프레미스에서 한국어 UI → 스캔 → 결과/리포트 흐름을 자동 캡처(스크린샷/trace)로 재현합니다.',
      tags: ['SaaS', 'On-Prem', 'Trace'],
    },
    {
      title: '계약 성능 SoT(Real Corpus/Snapshot)',
      description: '`contract_performance.json`(SoT)에서 SLA 가능 여부와 CI95를 자동 로드해, 계약/제안 문구를 근거와 1:1로 고정합니다.',
      tags: ['SoT', 'SLA', 'CI95'],
    },
    {
      title: '경쟁 벤치마크(동일 코퍼스)',
      description: '동일 코퍼스에서 Bandit/Semgrep 대비 confusion/metrics를 비교해 “왜 우리인가”를 수치로 제시합니다.',
      tags: ['Bandit', 'Semgrep', 'Benchmark'],
    },
    {
      title: 'CC/GS 적합성 검증(내부)',
      description: '32개 분석기 기능/문서/테스트 증빙을 묶어 제출 가능 상태로 관리합니다.',
      tags: ['CC(EAL2)', 'GS', 'Evidence'],
    },
  ]

  const stats = [
    { value: '32', label: '분석기' },
    { value: '10/10', label: 'OWASP Top10' },
    { value: '2/12', label: 'Q2 Blind' },
    { value: 'SaaS/On-Prem', label: '배포 모드' },
  ]

  return (
    <section id="testimonials" className="py-20 lg:py-32 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-brand-600 dark:text-brand-400 font-semibold text-sm uppercase tracking-wider mb-4">
            Evidence
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            재현 가능한 근거
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            기능/성능/보안 주장은 “문서·아티팩트·테스트·E2E 캡처”로만 말합니다.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl lg:text-4xl font-bold text-brand-600 mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Evidence Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {evidenceItems.map((item) => (
            <div
              key={item.title}
              className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700 transition-all duration-300 hover:shadow-xl"
            >
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{item.title}</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{item.description}</p>
              <div className="flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            “근거”를 먼저 보고 판단할 수 있도록 자료를 공개합니다
          </p>
          <a href="#validation" className="btn-primary inline-flex items-center gap-2">
            검증 자료 보기
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
