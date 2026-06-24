'use client'

export default function ProblemSection() {
  const problems = [
    {
      icon: '😫',
      title: '오탐 처리에 낭비되는 시간',
      description: '기존 SAST 도구는 오탐이 많아, 개발자가 실제 취약점 대신 경고를 분류하느라 시간을 소모합니다.',
      stat: '오탐',
      statLabel: '검토 비용',
      color: 'red',
    },
    {
      icon: '🐢',
      title: 'CI/CD 파이프라인 지연',
      description: '분석 시간이 길면 빌드/배포가 느려져 DevSecOps 자동화가 어려워집니다.',
      stat: '지연',
      statLabel: '자동화',
      color: 'orange',
    },
    {
      icon: '💸',
      title: '높은 도입 비용',
      description: '설치/운영/권한/정책/리포트 체계를 갖추는 데 시간이 많이 들면, 도입 자체가 장벽이 됩니다.',
      stat: '복잡',
      statLabel: '도입 장벽',
      color: 'yellow',
    },
  ]

  return (
    <section className="py-20 lg:py-32 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-red-600 dark:text-red-400 font-semibold text-sm uppercase tracking-wider mb-4">
            The Problem
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            기존 보안 도구의 <span className="text-red-600">한계</span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            많은 기업들이 SAST 도구를 도입하지만,
            실제로 효과를 보는 곳은 드뭅니다. 이유가 무엇일까요?
          </p>
        </div>

        {/* Problem Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem, index) => (
            <div
              key={index}
              className="group bg-slate-50 dark:bg-slate-900 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-slate-200 dark:border-slate-800 card-hover"
            >
              {/* Icon */}
              <div className="text-5xl mb-6">{problem.icon}</div>

              {/* Title */}
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                {problem.title}
              </h3>

              {/* Description */}
              <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                {problem.description}
              </p>

              {/* Stat */}
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
                problem.color === 'red' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                problem.color === 'orange' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
              }`}>
                <span className="text-2xl font-bold">{problem.stat}</span>
                <span className="text-sm">{problem.statLabel}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">
            이런 문제들을 겪고 계신가요?
          </p>
          <a href="#solution" className="text-brand-600 dark:text-brand-400 font-semibold inline-flex items-center gap-2 hover:gap-3 transition-all">
            해결책 보기
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
