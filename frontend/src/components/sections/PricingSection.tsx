'use client';

import { useEffect, useMemo, useState } from 'react';

import type { ContractPerformanceAnalyzerRow } from '@/lib/evidence';
import { fetchContractPerformance, sumPositives } from '@/lib/evidence';

export default function PricingSection() {
   const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
   const [rows, setRows] = useState<ContractPerformanceAnalyzerRow[] | null>(null);
   const [evidenceError, setEvidenceError] = useState<string | null>(null);

   useEffect(() => {
      const controller = new AbortController();
      fetchContractPerformance(controller.signal)
         .then(data => {
            setRows(data.analyzers);
            setEvidenceError(null);
         })
         .catch((err: unknown) => {
            const message = err instanceof Error ? err.message : String(err);
            setEvidenceError(message);
            setRows(null);
         });
      return () => controller.abort();
   }, []);

   const stats = useMemo(() => {
      if (!rows) {
         return {
            total: null as number | null,
            contractEligible: null as number | null,
            accuracySla: null as number | null,
            snapshotSla: null as number | null,
            posTotal: null as number | null,
            loaded: false,
         };
      }

      const contractEligible = rows.filter(r => r.contract_eligible);
      const accuracySla = contractEligible.filter(r => r.evidence_kind === 'real_corpus');
      const snapshotSla = contractEligible.filter(r => r.evidence_kind === 'snapshot');
      const posTotal = accuracySla.reduce((acc, r) => acc + sumPositives(r), 0);

      return {
         total: rows.length,
         contractEligible: contractEligible.length,
         accuracySla: accuracySla.length,
         snapshotSla: snapshotSla.length,
         posTotal,
         loaded: true,
      };
   }, [rows]);

   const slaSummary =
      stats.total !== null && stats.contractEligible !== null ? `${stats.contractEligible}/${stats.total}` : '—';
   const accuracySlaSummary = stats.accuracySla !== null ? String(stats.accuracySla) : '—';
   const snapshotSlaSummary = stats.snapshotSla !== null ? String(stats.snapshotSla) : '—';
   const posTotalSummary = stats.posTotal !== null ? String(stats.posTotal) : '—';

   const plans = [
      {
         name: 'Starter',
         description: '개인/소규모 팀을 위한 기본 플랜',
         features: [
            '월 10,000 라인 분석',
            '1개 프로젝트',
            '32개 분석기 전체 사용',
            'GitHub 연동',
            '기본 리포트(JSON/SARIF)',
            '이메일 지원',
         ],
         slaFeatures: [],
         cta: 'Beta 서비스 완료 후',
         popular: false,
      },
      {
         name: 'Professional',
         description: '확장 가능한 팀/프로덕션 CI 플랜',
         features: [
            '월 100,000 라인 분석',
            '10개 프로젝트',
            '32개 분석기 전체 사용',
            'GitHub/GitLab/Bitbucket 연동',
            'CI/CD 통합(Jenkins, CircleCI)',
            'Slack/Teams 알림',
            'SARIF 업로드(코드 스캐닝)',
            '우선 지원(24h 응답)',
         ],
         slaFeatures: [
            `계약서 SLA 표기 가능: ${slaSummary}`,
            `정확도 SLA(Real Corpus): ${accuracySlaSummary}`,
            `정합성 SLA(Snapshot): ${snapshotSlaSummary}`,
         ],
         cta: 'Beta 서비스 완료 후',
         popular: true,
      },
      {
         name: 'Enterprise',
         description: '규제/감사/대규모 조직을 위한 맞춤 플랜',
         features: [
            '무제한 라인 분석',
            '무제한 프로젝트',
            '온프렘/전용망 배포 옵션',
            'SSO/SAML',
            '전담 기술 지원',
            'SIEM/SARIF 연동 지원',
            'LLM 기반 설명 기능(옵션, 정책 기반)',
         ],
         slaFeatures: [
            `계약서 SLA 표기 가능: ${slaSummary}`,
            `정확도 SLA(Real Corpus): ${accuracySlaSummary}개 · 양성 표본 합계 ${posTotalSummary}`,
            `정합성 SLA(Snapshot): ${snapshotSlaSummary}개 · fixture 스냅샷 100% 일치`,
            '운영 SLO/SLA는 docs/ops_slo.md 초안 기준으로 계약 범위에서 협의',
         ],
         cta: 'Beta 서비스 완료 후',
         popular: false,
      },
   ];

   return (
      <section id="pricing" className="py-20 lg:py-32">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
               <span className="inline-block text-brand-600 dark:text-brand-400 font-semibold text-sm uppercase tracking-wider mb-4">
                  요금제
               </span>
               <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
                  SLA/근거 기반 가격 정책
               </h2>
               <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-8">
                  계약서에 표기 가능한 SLA는 SoT(`contract_performance.json`) 기반으로만 산정합니다.
                  <br className="hidden sm:block" />
                  현재 계약서 SLA 표기 가능: <strong className="text-emerald-600">{slaSummary}</strong>
                  {!stats.loaded && <span className="ml-2 text-xs text-slate-500">(증빙 로딩 중/미연결)</span>}
               </p>
               {evidenceError ? (
                  <p className="text-sm text-amber-700 dark:text-amber-400">증빙 API 연결 실패: {evidenceError}</p>
               ) : null}

               <div className="inline-flex items-center gap-4 bg-slate-100 dark:bg-slate-800 rounded-full p-1">
                  <button
                     onClick={() => setBillingCycle('monthly')}
                     className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                        billingCycle === 'monthly'
                           ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow'
                           : 'text-slate-600 dark:text-slate-400'
                     }`}>
                     월간 결제
                  </button>
                  <button
                     onClick={() => setBillingCycle('yearly')}
                     className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                        billingCycle === 'yearly'
                           ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow'
                           : 'text-slate-600 dark:text-slate-400'
                     }`}>
                     연간 결제
                     <span className="ml-2 text-xs text-accent-600 font-bold">-20%</span>
                  </button>
               </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8 lg:gap-6">
               {plans.map((plan, index) => (
                  <div
                     key={index}
                     className={`relative bg-white dark:bg-slate-800 rounded-2xl p-8 ${
                        plan.popular
                           ? 'ring-2 ring-brand-500 shadow-xl scale-105 z-10'
                           : 'border border-slate-200 dark:border-slate-700'
                     }`}>
                     {plan.popular && (
                        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                           <span className="bg-brand-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                              추천
                           </span>
                        </div>
                     )}

                     <div className="mb-6">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{plan.name}</h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">{plan.description}</p>
                     </div>

                     <ul className="space-y-3 mb-8">
                        {plan.features.map((feature, fIndex) => (
                           <li
                              key={fIndex}
                              className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                              <svg
                                 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5"
                                 fill="none"
                                 stroke="currentColor"
                                 viewBox="0 0 24 24">
                                 <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                 />
                              </svg>
                              {feature}
                           </li>
                        ))}
                     </ul>

                     {plan.slaFeatures.length > 0 && (
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 border border-emerald-200 dark:border-emerald-800 mb-6">
                           <div className="flex items-center gap-2 mb-3">
                              <svg
                                 className="w-5 h-5 text-emerald-600"
                                 fill="none"
                                 stroke="currentColor"
                                 viewBox="0 0 24 24">
                                 <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                 />
                              </svg>
                              <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                                 SLA/근거
                              </span>
                           </div>
                           <ul className="space-y-2">
                              {plan.slaFeatures.map((feature, fIndex) => (
                                 <li
                                    key={fIndex}
                                    className="flex items-start gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                                    <svg
                                       className="w-4 h-4 flex-shrink-0 mt-0.5"
                                       fill="none"
                                       stroke="currentColor"
                                       viewBox="0 0 24 24">
                                       <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M5 13l4 4L19 7"
                                       />
                                    </svg>
                                    {feature}
                                 </li>
                              ))}
                           </ul>
                        </div>
                     )}

                     <button
                        className={`w-full py-3 px-6 rounded-xl font-semibold transition-all ${
                           plan.popular
                              ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-500/30'
                              : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-900 dark:text-white'
                        }`}>
                        {plan.cta}
                     </button>
                  </div>
               ))}
            </div>
         </div>
      </section>
   );
}
