import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

// Production deployments must set NEXT_PUBLIC_SITE_URL to their canonical
// origin (e.g. https://app.securityscanner.co.kr). The localhost fallback
// is intentional for local development; og:url / twitter:image absolute
// paths are derived from this value.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === 'production'
    ? 'https://app.securityscanner.co.kr'
    : 'http://localhost:5000')

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Security Scanner | 엔터프라이즈 보안 코드 분석',
  description: '근거 기반 검증과 재현 가능한 리포트로 코드 보안 취약점과 품질 이슈를 분석합니다. 외부 기준은 clean hold-out 12/15 (weak_random N=1 caveat), Q2 blind 2/12로 분리해 공개합니다.',
  keywords: ['보안', 'SAST', '정적분석', 'SQL Injection', 'XSS', '취약점 스캐너', 'OWASP', '보안진단'],
  openGraph: {
    title: 'Security Scanner | 엔터프라이즈 보안 코드 분석',
    description: '코드 스캔, SBOM, 품질 분석 결과를 SARIF/HTML/JSON으로 제공하고 검증 기준을 외부/내부로 분리해 표시합니다.',
    type: 'website',
    locale: 'ko_KR',
    siteName: 'Security Scanner',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Security Scanner | 엔터프라이즈 보안 코드 분석',
    description: '근거 기반 검증과 재현 가능한 보안 리포트를 제공합니다.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const enableExternalFonts = process.env.NEXT_PUBLIC_EXTERNAL_FONTS === 'true'

  return (
    <html lang="ko" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#020617" />
        {/* Optional external font CDN (disable by default for on-prem / restricted networks) */}
        {enableExternalFonts ? (
          <link
            rel="stylesheet"
            href="https://cdn.jsdelivr.net/gh/niceb5y/kopubworldfonts@1.0.0/css/kopubworld-dotum.min.css"
          />
        ) : null}
      </head>
      <body className="antialiased">
        <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
