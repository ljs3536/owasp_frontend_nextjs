'use client'

export default function HeroSection() {
  const cleanHoldoutPassCount = 12

  return (
    <section className="relative min-h-screen flex items-center hero-gradient pt-20 z-0">
      {/* Background Pattern */}
      <div className="absolute inset-0 grid-bg opacity-50 -z-10"></div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Column - Text */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400 px-4 py-2 rounded-full text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-500"></span>
              </span>
              외부 기준: clean 12/15 PASS (weak_random N=1 caveat)
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white leading-tight">
              오탐을 줄이는
              <br />
              차세대 보안 분석
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              오탐 분류와 긴 분석 시간에 지치셨나요?
              <br />
              <strong className="text-slate-900 dark:text-white">Security Scanner</strong>는 근거와 재현 정보를 함께 리포트합니다.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#demo"
                className="btn-primary text-center text-lg px-8 py-4 relative group"
              >
                <span className="pulse-ring bg-brand-500"></span>
                <span className="relative">무료로 시작하기</span>
              </a>
              <a
                href="#pricing"
                className="btn-secondary text-center text-lg px-8 py-4"
              >
                가격 확인하기
              </a>
            </div>

            {/* Social Proof */}
            <div className="flex items-center gap-8 pt-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-slate-900 dark:text-white">32</div>
                <div className="text-sm text-slate-500">분석기</div>
              </div>
              <div className="w-px h-12 bg-slate-200 dark:bg-slate-700"></div>
              <div className="text-center">
                <div className="text-3xl font-bold text-slate-900 dark:text-white">2</div>
                <div className="text-sm text-slate-500">배포 옵션</div>
              </div>
              <div className="w-px h-12 bg-slate-200 dark:bg-slate-700"></div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent-600">{cleanHoldoutPassCount}/15</div>
                <div className="text-sm text-slate-500">Clean hold-out</div>
                <div className="text-xs text-slate-400">weak_random N=1 caveat</div>
              </div>
            </div>
          </div>

          {/* Right Column - Visual */}
          <div className="relative">
            {/* Score Card */}
            <div className="relative bg-slate-900 rounded-2xl p-8 shadow-2xl">
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-accent-500 rounded-2xl blur-lg opacity-30"></div>

              <div className="relative">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <span className="text-slate-400 text-sm font-mono">scan_results.json</span>
                </div>

                {/* Score Display */}
                <div className="text-center py-8">
                  <div className="score-badge inline-flex items-center justify-center w-32 h-32 rounded-full text-white mb-4">
                    <div>
                      <div className="text-4xl font-bold">{cleanHoldoutPassCount}/15</div>
                      <div className="text-sm opacity-80">Generic-only</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">Scorecard(외부 기준)</h3>
                  <p className="text-slate-400 text-sm">Clean hold-out: 12/15 PASS (weak_random N=1 caveat)</p>
                  <p className="text-slate-500 text-xs">weak_random N=1 caveat</p>
                  <p className="text-slate-400 text-sm">Q2 blind: 2/12 PASS</p>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-700">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent-400">2/12</div>
                    <div className="text-xs text-slate-400">Q2 Blind</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-brand-400">32</div>
                    <div className="text-xs text-slate-400">분석기</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">ms급</div>
                    <div className="text-xs text-slate-400">분석 속도</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge - Evidence */}
            <div className="absolute -bottom-4 -left-4 bg-white dark:bg-slate-800 rounded-xl shadow-xl p-4 flex items-center gap-3 animate-float">
              <div className="w-10 h-10 bg-accent-100 dark:bg-accent-900/30 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-white text-sm">근거 기반 검증</div>
                <div className="text-xs text-slate-500">SoT 자동 반영</div>
              </div>
            </div>

            {/* Floating Badge - Source Non-Upload */}
            <div className="absolute top-0 -right-4 bg-slate-900 dark:bg-slate-800 border border-accent-500/50 rounded-xl shadow-xl p-4 flex items-center gap-3 animate-float" style={{ animationDelay: '0.5s' }}>
              <div className="w-10 h-10 bg-accent-500/20 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold text-white text-sm">소스코드 비업로드</div>
                <div className="text-xs text-slate-400">온프레미스 지원</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-400">
        <span className="text-sm">Scroll</span>
        <svg className="w-5 h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  )
}
