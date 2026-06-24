'use client'

export default function SolutionSection() {
  const layers = [
    {
      number: '01',
      title: '조기 안전 변수 식별',
      description: '파라미터 바인딩, ORM 패턴, escape 함수 등 안전한 코드를 먼저 식별하여 불필요한 경고를 제거합니다.',
      features: ['Parameterized Query 인식', 'ORM 패턴 탐지', '안전 함수 화이트리스트'],
      color: 'brand',
    },
    {
      number: '02',
      title: '반복문 분석 알고리즘',
      description: '핵심 기술. 반복문 내부의 데이터 흐름을 추적하여 복잡한 취약점도 탐지합니다.',
      features: ['루프 불변 코드 분석', '컬렉션 상태 추적', '조건 분기 평가'],
      color: 'accent',
      highlight: true,
    },
    {
      number: '03',
      title: '최종 검증 단계',
      description: '탐지 결과에 CWE/OWASP 매핑과 근거를 붙이고, 검증 로그로 재현 가능성을 확인합니다.',
      features: ['다중 신뢰도 검증', 'CWE/OWASP 매핑', '증거 기반 리포트'],
      color: 'purple',
    },
  ]

  return (
    <section id="solution" className="py-20 lg:py-32 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-accent-600 dark:text-accent-400 font-semibold text-sm uppercase tracking-wider mb-4">
            The Solution
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            3단계 정밀 분석 시스템
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Security Scanner는 세 겹의 방어 체계로
            <br className="hidden sm:block" />
            불필요한 경고를 줄이고, 근거 기반 리포트만 제공합니다.
          </p>
        </div>

        {/* Layers */}
        <div className="space-y-8">
          {layers.map((layer, index) => (
            <div
              key={index}
              className={`relative rounded-2xl p-8 lg:p-12 transition-all duration-300 ${
                layer.highlight
                  ? 'bg-gradient-to-r from-accent-600 to-accent-500 text-white shadow-xl shadow-accent-500/20'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {/* Highlight Badge */}
              {layer.highlight && (
                <div className="absolute -top-3 right-8 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
                  핵심 기술
                </div>
              )}

              <div className="grid lg:grid-cols-12 gap-8 items-center">
                {/* Number */}
                <div className="lg:col-span-2">
                  <span className={`text-6xl lg:text-7xl font-bold ${
                    layer.highlight ? 'text-white/30' : 'text-slate-200 dark:text-slate-700'
                  }`}>
                    {layer.number}
                  </span>
                </div>

                {/* Content */}
                <div className="lg:col-span-6">
                  <h3 className={`text-2xl font-bold mb-4 ${
                    layer.highlight ? 'text-white' : 'text-slate-900 dark:text-white'
                  }`}>
                    {layer.title}
                  </h3>
                  <p className={`text-lg leading-relaxed ${
                    layer.highlight ? 'text-white/90' : 'text-slate-600 dark:text-slate-400'
                  }`}>
                    {layer.description}
                  </p>
                </div>

                {/* Features */}
                <div className="lg:col-span-4">
                  <ul className="space-y-3">
                    {layer.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-center gap-3">
                        <svg className={`w-5 h-5 flex-shrink-0 ${
                          layer.highlight ? 'text-white' : 'text-accent-500'
                        }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className={`text-sm ${
                          layer.highlight ? 'text-white/90' : 'text-slate-600 dark:text-slate-400'
                        }`}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Result */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-accent-600">12/15</div>
              <div className="text-sm text-slate-500">Clean hold-out</div>
              <div className="text-xs text-slate-400">weak_random N=1 caveat</div>
            </div>
            <div className="w-px h-16 bg-slate-200 dark:bg-slate-700"></div>
            <div className="text-center">
              <div className="text-4xl font-bold text-brand-600">2/12</div>
              <div className="text-sm text-slate-500">Q2 blind</div>
            </div>
            <div className="w-px h-16 bg-slate-200 dark:bg-slate-700"></div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600">공개</div>
              <div className="text-sm text-slate-500">FP/FN 근거</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
