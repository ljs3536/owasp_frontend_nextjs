'use client';

import { useState } from 'react';

export default function EnterpriseSecuritySection() {
   const [activeTab, setActiveTab] = useState<'onprem' | 'agent' | 'cicd'>('onprem');

   const deploymentModels = {
      onprem: {
         title: '완전 온프레미스',
         subtitle: '소스코드가 절대 외부로 나가지 않습니다',
         description:
            '고객 인프라 내부에서만 스캐너가 실행됩니다. Docker 컨테이너 또는 Python 패키지로 설치하면, 모든 분석이 사내 네트워크 안에서 완료됩니다.',
         features: [
            '100% 오프라인 동작 가능',
            '사내 서버/K8s/Private Cloud 배포',
            'CLI 또는 REST API 선택',
            '결과는 SARIF/JSON으로 로컬 저장',
         ],
         code: `# 고객 인프라 내부에서 실행
pip install securityscanner

# 전체 프로젝트 스캔 (오프라인)
securityscanner scan --target ./src \\
  --profile security_extended \\
  --format sarif > report.sarif

# 코드 스니펫 제거 + 경로 익명화
securityscanner scan --target ./src \\
  --no-snippets --anonymize-paths`,
      },
      agent: {
         title: '로컬 에이전트 + 대시보드',
         subtitle: '분석은 로컬에서, 통계만 중앙으로',
         description:
            '에이전트가 고객 인프라에서 코드를 분석하고, 익명화된 메트릭만 중앙 대시보드로 전송합니다. 코드 스니펫과 전체 경로는 전송되지 않습니다.',
         features: [
            '코드는 100% 고객 인프라에 유지',
            '이슈 요약/통계만 선택적 전송',
            '코드 스니펫 자동 제거 옵션',
            '파일 경로 익명화 옵션',
         ],
         code: `# Python API로 프라이버시 옵션 설정
from unified_analyzers.api import SecurityScanner, ScanConfig

config = ScanConfig(
    profile="security_extended",
    include_snippets=False,   # 코드 스니펫 제거
    anonymize_paths=True,     # 경로 익명화
)

scanner = SecurityScanner(config)
result = scanner.scan("./src")

# 익명화된 결과만 외부로 전송 가능
summary = result.summary()`,
      },
      cicd: {
         title: 'CI/CD 통합',
         subtitle: '빌드 파이프라인에서 직접 분석',
         description:
            'GitHub Actions, GitLab CI, Jenkins 등에서 코드가 있는 곳에서 바로 스캔합니다. 코드는 CI 환경을 벗어나지 않으며, SARIF 결과만 아티팩트로 저장됩니다.',
         features: ['GitHub Security 연동 지원', 'GitLab SAST 포맷 호환', 'PR/MR 차단 정책 설정', 'SARIF 표준 출력'],
         code: `# .github/workflows/security-scan.yml
name: Security Scan
on: [push, pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Run Security Scanner
        run: |
          pip install securityscanner
          securityscanner scan --target . \\
            --profile ci \\
            --format sarif > results.sarif

      - name: Upload SARIF
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: results.sarif`,
      },
   };

   const securityFeatures = [
      {
         icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
               />
            </svg>
         ),
         title: '소스코드 비업로드',
         description: '코드가 고객 인프라를 벗어나지 않습니다. 분석 엔진이 고객에게 가서 일합니다.',
      },
      {
         icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
               />
            </svg>
         ),
         title: '프라이버시 옵션',
         description: '코드 스니펫 제거, 파일 경로 익명화 등 민감 정보 보호 옵션을 제공합니다.',
      },
      {
         icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
               />
            </svg>
         ),
         title: '표준 포맷 출력',
         description: 'SARIF, JSON, SPDX 등 업계 표준 포맷으로 출력하여 기존 도구와 연동됩니다.',
      },
      {
         icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
               />
            </svg>
         ),
         title: '감사 가능성',
         description: '검증 스위트와 테스트 케이스를 함께 제공하여 탐지 성능을 직접 검증할 수 있습니다.',
      },
   ];

   const model = deploymentModels[activeTab];

   return (
      <section id="enterprise" className="py-20 lg:py-32 bg-slate-900 text-white">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="text-center mb-16">
               <span className="inline-block text-accent-400 font-semibold text-sm uppercase tracking-wider mb-4">
                  Enterprise Security
               </span>
               <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                  고객의 소스코드는
                  <br />
                  <span className="text-accent-400">고객 인프라에만</span> 존재합니다
               </h2>
               <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                  우리는 코드를 받지 않습니다. 분석 엔진이 고객에게 가서 일하고,
                  <br className="hidden sm:block" />
                  익명화된 리포트만 선택적으로 전송됩니다.
               </p>
            </div>

            {/* Security Features Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
               {securityFeatures.map((feature, index) => (
                  <div
                     key={index}
                     className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-accent-500/50 transition-colors">
                     <div className="text-accent-400 mb-4">{feature.icon}</div>
                     <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                     <p className="text-slate-400 text-sm">{feature.description}</p>
                  </div>
               ))}
            </div>

            {/* Deployment Models */}
            <div className="bg-slate-800/30 border border-slate-700 rounded-2xl overflow-hidden">
               {/* Tabs */}
               <div className="flex border-b border-slate-700">
                  {Object.entries(deploymentModels).map(([key, value]) => (
                     <button
                        key={key}
                        onClick={() => setActiveTab(key as 'onprem' | 'agent' | 'cicd')}
                        className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                           activeTab === key
                              ? 'bg-slate-800 text-white border-b-2 border-accent-500'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                        }`}>
                        {value.title}
                     </button>
                  ))}
               </div>

               {/* Content */}
               <div className="p-8 lg:p-12">
                  <div className="grid lg:grid-cols-2 gap-12">
                     {/* Description */}
                     <div>
                        <h3 className="text-2xl font-bold mb-2">{model.title}</h3>
                        <p className="text-accent-400 mb-4">{model.subtitle}</p>
                        <p className="text-slate-400 mb-6">{model.description}</p>

                        <ul className="space-y-3">
                           {model.features.map((feature, index) => (
                              <li key={index} className="flex items-center gap-3">
                                 <svg
                                    className="w-5 h-5 text-accent-500 flex-shrink-0"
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
                                 <span className="text-slate-300">{feature}</span>
                              </li>
                           ))}
                        </ul>
                     </div>

                     {/* Code Example */}
                     <div className="bg-slate-900 rounded-xl overflow-hidden">
                        <div className="flex items-center gap-2 px-4 py-3 bg-slate-800 border-b border-slate-700">
                           <div className="flex gap-1.5">
                              <div className="w-3 h-3 rounded-full bg-red-500"></div>
                              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                              <div className="w-3 h-3 rounded-full bg-green-500"></div>
                           </div>
                           <span className="text-slate-400 text-sm ml-2">예제 코드</span>
                        </div>
                        <pre className="p-4 text-sm text-green-400 overflow-x-auto">
                           <code>{model.code}</code>
                        </pre>
                     </div>
                  </div>
               </div>
            </div>

            {/* How We Handle Your Code */}

            {/* Trust Badges */}
         </div>
      </section>
   );
}
