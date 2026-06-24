'use client'

import { ShieldCheckIcon, DocumentTextIcon, ExclamationTriangleIcon, ChartBarIcon } from '@heroicons/react/24/outline'

export default function SupplyChainSection() {
  const features = [
    {
      icon: DocumentTextIcon,
      title: 'CycloneDX 1.6 SBOM 생성',
      description: '국제 표준 CycloneDX 1.6 형식으로 소프트웨어 구성요소 목록을 자동 생성합니다.',
      details: ['Python (pip, poetry)', 'npm (package-lock.json)', 'Component 자동 병합', 'Dependency 추적']
    },
    {
      icon: ExclamationTriangleIcon,
      title: '공급망 위협 탐지',
      description: 'SBOM 기반으로 5가지 공급망 보안 위협을 자동으로 탐지합니다.',
      details: ['Typosquatting 의심', 'Dependency Confusion', '알려진 취약 OSS', 'Unpinned 의존성']
    },
    {
      icon: ShieldCheckIcon,
      title: '오프라인 우선 구조',
      description: '폐쇄망·공공망 환경에서 외부 네트워크 없이도 SBOM 생성과 위협 탐지가 가능합니다.',
      details: ['OSV API 선택적 활성화', '로컬 취약점 DB', '정책 기반 통제', 'CI/CD 통합']
    },
    {
      icon: ChartBarIcon,
      title: '운영형 대시보드',
      description: 'SBOM을 단순 파일이 아니라 운영 가능한 자산으로 관리할 수 있습니다.',
      details: ['Risk Score 산출', 'Component 인벤토리', 'Vulnerability 연계', 'Threat 가시화']
    }
  ]

  const threatTypes = [
    {
      name: 'Known Vulnerable Component',
      severity: 'HIGH',
      description: '알려진 보안 취약점이 있는 오픈소스 컴포넌트 탐지'
    },
    {
      name: 'Typosquatting Suspect',
      severity: 'MEDIUM',
      description: '유명 패키지명을 모방한 악성 패키지 의심 탐지'
    },
    {
      name: 'Dependency Confusion Risk',
      severity: 'MEDIUM',
      description: '내부 패키지명과 공개 저장소 충돌 위험 탐지'
    },
    {
      name: 'Unpinned Dependency',
      severity: 'LOW',
      description: '버전 고정되지 않은 의존성으로 인한 drift 위험'
    },
    {
      name: 'Missing License Metadata',
      severity: 'INFO',
      description: '라이선스 정보 누락으로 인한 컴플라이언스 리스크'
    }
  ]

  const severityColors = {
    HIGH: 'text-red-600 bg-red-50 border-red-200',
    MEDIUM: 'text-orange-600 bg-orange-50 border-orange-200',
    LOW: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    INFO: 'text-blue-600 bg-blue-50 border-blue-200'
  }

  return (
    <section id="supply-chain" className="py-24 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-blue-700 text-sm font-medium mb-4">
            <ShieldCheckIcon className="w-4 h-4" />
            <span>Supply Chain Security</span>
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            SBOM 기반 공급망 보안 관리
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            CycloneDX 1.6 표준 SBOM을 생성하고, 5가지 공급망 위협을 자동 탐지하여 소프트웨어 자산 가시성과 운영 리스크 관리를 통합합니다.
          </p>
        </div>

        {/* Core Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, idx) => (
            <div key={idx} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-slate-600 text-sm mb-4">
                {feature.description}
              </p>
              <ul className="space-y-2">
                {feature.details.map((detail, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-500">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Threat Detection Scenarios */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              공급망 위협 탐지 시나리오
            </h3>
            <p className="text-slate-600">
              SBOM 기반으로 5가지 공급망 보안 위협을 자동 탐지하고 Risk Score를 산출합니다.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {threatTypes.map((threat, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 text-sm">
                    {threat.name}
                  </h4>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium border ${severityColors[threat.severity as keyof typeof severityColors]}`}>
                    {threat.severity}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {threat.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <a
            href="/scan"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
          >
            <DocumentTextIcon className="w-5 h-5" />
            <span>지금 SBOM 생성하기</span>
          </a>
          <p className="mt-4 text-sm text-slate-500">
            Python, npm 프로젝트의 SBOM을 즉시 생성하고 공급망 위협을 탐지해보세요
          </p>
        </div>
      </div>
    </section>
  )
}
