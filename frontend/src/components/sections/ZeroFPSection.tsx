'use client'

export default function ZeroFPSection() {
  return (
    <section className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-900/40" id="zero-fp">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          {/* Left – 메시지 */}
          <div className="flex-1 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              왜 <span className="gradient-text">오탐 재발 방지</span>를 말하나요?
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              기존 보안 스캐너는 오탐으로 개발자를 지치게 합니다.
              <br />
              <strong className="text-slate-900 dark:text-white">Security Scanner</strong>는 다른 접근을 택했습니다.
            </p>
            <ul className="space-y-2 text-slate-700 dark:text-slate-200 text-sm sm:text-base">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-semibold">
                  ✓
                </span>
                <span>Safe Corpus(회귀용) 기준으로 <strong>동일 오탐 재발</strong>을 방지합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-semibold">
                  ✓
                </span>
                <span>Vulnerable Corpus(회귀용)에서 탐지 성능을 <strong>지속적으로 검증</strong>합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-semibold">
                  ✓
                </span>
                <span>새로운 오탐이 발견되면 코퍼스에 편입하고 규칙을 수정해, <strong>같은 오탐이 두 번 다시 나오지 않게</strong> 만듭니다.</span>
              </li>
            </ul>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              * 모든 상황에서 오탐이 “제로”라는 뜻이 아니라, 우리가 관리하는 코퍼스 기준으로 동일 FP 재발을 줄이는 품질 관리 체계를 의미합니다.
            </p>
          </div>

          {/* Right – 다이어그램 스타일 박스 */}
          <div className="flex-1">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-5 sm:p-6">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                FP 재발 방지 품질 관리 체계
              </div>
              <div className="space-y-4 text-[11px] sm:text-xs text-slate-700 dark:text-slate-200 font-mono">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="font-semibold">Safe Corpus</div>
                    <div className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] sm:text-[11px]">
                      FP 재발 방지(회귀)
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                    <div className="px-2 py-1 rounded bg-slate-900/5 dark:bg-slate-800">
                      Safe Code
                      <span className="ml-1 text-[10px] text-slate-500">검증된 안전 코드</span>
                    </div>
                    <div className="text-center text-slate-400">▶</div>
                    <div className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500">
                      재발 없음
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="font-semibold">Vulnerable Corpus</div>
                      <div className="px-2 py-1 rounded-full bg-brand-500/10 text-brand-500 text-[10px] sm:text-[11px]">
                        취약점 탐지 검증
                      </div>
                    </div>
                  <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                    <div className="px-2 py-1 rounded bg-slate-900/5 dark:bg-slate-800">
                      Vuln Code
                      <span className="ml-1 text-[10px] text-slate-500">의도적 취약 코드</span>
                    </div>
                    <div className="text-center text-slate-400">▶</div>
                    <div className="px-2 py-1 rounded bg-brand-500/10 text-brand-400">
                      취약점 탐지
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-900 text-slate-50 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-emerald-300">
                    새 오탐이 발견되면?
                  </div>
                  <div className="grid gap-1">
                    <div>1. FP 발생 코드 → Safe Corpus에 추가</div>
                    <div>2. 규칙/스코핑 수정으로 엔진 개선</div>
                    <div>3. 회귀 방지 E2E 테스트에 포함 → 재발 방지</div>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">
                    이 사이클을 매 릴리스마다 자동으로 돌려 “같은 오탐은 두 번 허용하지 않는” 스캐너를 만듭니다.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
