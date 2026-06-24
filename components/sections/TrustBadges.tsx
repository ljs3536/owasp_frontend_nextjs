'use client'

export default function TrustBadges() {
  const evidenceBadges = [
    { name: 'CC/GS 적합성 검증(내부)', logo: '🧾' },
    { name: '계약 SLA(SoT)', logo: '📌' },
    { name: 'SaaS + 온프레미스', logo: '🧩' },
    { name: '표준 리포트(SARIF/HTML/JSON)', logo: '📄' },
  ]

  const certifications = [
    { label: 'CC/GS', status: '준비 중(내부)' },
    { label: 'SLA', status: 'SoT 기반' },
    { label: 'Audit Log', status: '옵션' },
    { label: 'Metrics', status: 'Prometheus' },
  ]

  const securityHighlights = [
    { icon: '🔒', text: '소스코드 비업로드(온프레미스)', highlight: true },
    { icon: '🧱', text: '망분리/온프레미스 배포' },
    { icon: '📦', text: 'Docker/Helm 배포' },
    { icon: '🧾', text: '감사 로그(옵션)' },
  ]

  return (
    <section className="py-12 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Evidence badges */}
        <div className="text-center mb-8">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            과장 없는 메시지를 위해, 페이지의 핵심 문구를 “근거(SoT/테스트/리포트)”에 맞춰 제공합니다
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16">
            {evidenceBadges.map((partner) => (
              <div
                key={partner.name}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                <span className="text-2xl">{partner.logo}</span>
                <span className="font-medium">{partner.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications & Stats */}
        <div className="flex flex-wrap justify-center items-center gap-6 pt-8 border-t border-slate-200 dark:border-slate-800">
          {certifications.map((cert) => (
            <div
              key={cert.label}
              className="flex items-center gap-2 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg shadow-sm"
            >
              <svg className="w-5 h-5 text-accent-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              <span className="font-medium text-slate-700 dark:text-slate-300 text-sm">{cert.label}</span>
              <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                {cert.status}
              </span>
            </div>
          ))}
        </div>

        {/* Security Highlights */}
        <div className="flex flex-wrap justify-center items-center gap-4 pt-6 mt-6 border-t border-slate-200 dark:border-slate-800">
          {securityHighlights.map((item) => (
            <div
              key={item.text}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
                item.highlight
                  ? 'bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 border border-accent-200 dark:border-accent-800'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 shadow-sm'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
