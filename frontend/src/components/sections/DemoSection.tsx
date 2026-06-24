'use client'

import { useState } from 'react'
import { fetchWithAuth } from '@/lib/api'

// API_URL은 lib/api에서 import (단일 소스)

// 언어별 예제 코드
const CODE_EXAMPLES = {
  python: {
    filename: 'vulnerable.py',
    code: `# SQL Injection 취약점 예시
from flask import Flask, request
import sqlite3

app = Flask(__name__)

@app.route('/user')
def get_user():
    user_id = request.args.get('id')
    # 취약한 코드: 사용자 입력을 직접 쿼리에 연결
    query = "SELECT * FROM users WHERE id = " + user_id
    conn = sqlite3.connect('db.sqlite')
    result = conn.execute(query)  # SQL Injection!
    return str(result.fetchall())

@app.route('/user_safe')
def get_user_safe():
    user_id = request.args.get('id')
    # 안전한 코드: 파라미터 바인딩 사용
    query = "SELECT * FROM users WHERE id = ?"
    conn = sqlite3.connect('db.sqlite')
    result = conn.execute(query, (user_id,))  # Safe!
    return str(result.fetchall())`,
  },
  javascript: {
    filename: 'vulnerable.js',
    code: `// XSS 취약점 예시
const express = require('express');
const app = express();

// 취약한 코드: 사용자 입력을 직접 HTML에 삽입
app.get('/greet', (req, res) => {
    const name = req.query.name;
    res.send(\`<h1>Hello, \${name}!</h1>\`);  // XSS!
});

// 안전한 코드: 입력 이스케이프
const escapeHtml = (str) => {
    return str.replace(/[&<>"']/g, (m) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;',
        '"': '&quot;', "'": '&#39;'
    })[m]);
};

app.get('/greet_safe', (req, res) => {
    const name = escapeHtml(req.query.name);
    res.send(\`<h1>Hello, \${name}!</h1>\`);  // Safe!
});`,
  },
}

export default function DemoSection() {
  const [language, setLanguage] = useState<'python' | 'javascript'>('python')
  const [code, setCode] = useState(CODE_EXAMPLES.python.code)
  const [isScanning, setIsScanning] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [scanTime, setScanTime] = useState<number | null>(null)

  const handleLanguageChange = (lang: 'python' | 'javascript') => {
    setLanguage(lang)
    setCode(CODE_EXAMPLES[lang].code)
    setResults(null)
    setError(null)
  }

  const handleScan = async () => {
    setIsScanning(true)
    setError(null)
    const startTime = Date.now()

    try {
      const response = await fetchWithAuth('/api/v1/scan/code', {
        method: 'POST',
        body: JSON.stringify({
          code: code,
          filename: CODE_EXAMPLES[language].filename,
          min_severity: 'LOW',
          min_confidence: 0.5,
        }),
      })

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`)
      }

      const data = await response.json()
      setScanTime(Date.now() - startTime)

      const formatIssueType = (rawType: string): string => {
        if (rawType === 'Argument Injection') {
          return 'Command Injection (Argument)'
        }
        return rawType
      }

      // Transform API response
      const vulnerabilities = data.issues.map((issue: any) => {
        const rawType = String(issue.type || '')
        return {
          type: formatIssueType(rawType),
          severity: issue.severity,
          line: issue.line,
          message: issue.message,
          cwe: issue.cwe,
          owasp: issue.owasp,
          analyzer: issue.rule_id || rawType.toLowerCase().replace(/\s+/g, '_'),
        }
      })

      // Count by severity
      const summary = {
        total: vulnerabilities.length,
        critical: vulnerabilities.filter((v: any) => v.severity === 'CRITICAL').length,
        high: vulnerabilities.filter((v: any) => v.severity === 'HIGH').length,
        medium: vulnerabilities.filter((v: any) => v.severity === 'MEDIUM').length,
        low: vulnerabilities.filter((v: any) => v.severity === 'LOW').length,
        falsePositives: 0,
      }

      setResults({
        vulnerabilities,
        summary,
        scanId: data.scan_id,
        duration: data.duration_ms,
      })
    } catch (err) {
      console.error('Scan error:', err)
      setError('백엔드 서버에 연결할 수 없습니다. 데모 모드로 전환합니다.')

      // Fallback to demo mode
      setTimeout(() => {
        const demoResults = language === 'python' ? {
          vulnerabilities: [
            {
              type: 'SQL Injection',
              severity: 'CRITICAL',
              line: 13,
              message: 'SQL injection: tainted variable in SQL query',
              cwe: 'CWE-89',
              owasp: 'A03:2021',
              analyzer: 'sqli_v2',
            }
          ],
          summary: { total: 1, critical: 1, high: 0, medium: 0, low: 0, falsePositives: 0 },
        } : {
          vulnerabilities: [
            {
              type: 'XSS',
              severity: 'CRITICAL',
              line: 8,
              message: 'Potential XSS: unsafe string interpolation in HTML response',
              cwe: 'CWE-79',
              owasp: 'A03:2021',
              analyzer: 'js_xss',
            }
          ],
          summary: { total: 1, critical: 1, high: 0, medium: 0, low: 0, falsePositives: 0 },
        }
        setResults(demoResults)
        setScanTime(150)
      }, 500)
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <section id="demo" className="py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-brand-600 dark:text-brand-400 font-semibold text-sm uppercase tracking-wider mb-4">
            Live Demo
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            직접 체험해보세요
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            코드를 입력하면 실시간으로 보안 취약점을 분석합니다.
            <br className="hidden sm:block" />
            근거 기반 탐지 결과와 수정 가이드를 확인하세요.
          </p>
        </div>

        {/* Language Selector */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => handleLanguageChange('python')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              language === 'python'
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Python
          </button>
          <button
            onClick={() => handleLanguageChange('javascript')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              language === 'javascript'
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            JavaScript
          </button>
        </div>

        {/* Demo Area */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Code Editor */}
          <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="text-slate-400 text-sm ml-2">{CODE_EXAMPLES[language].filename}</span>
              </div>
              {scanTime && (
                <span className="text-xs text-slate-500">
                  {scanTime}ms
                </span>
              )}
            </div>
            <div className="p-4">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-64 bg-transparent text-green-400 font-mono text-sm resize-none focus:outline-none"
                spellCheck={false}
              />
            </div>
            <div className="px-4 py-3 bg-slate-800 border-t border-slate-700">
              <button
                onClick={handleScan}
                disabled={isScanning}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-brand-600/50 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                {isScanning ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    분석 중...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    보안 스캔 실행
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white">분석 결과</h3>
              {results?.duration && (
                <span className="text-xs text-slate-500">
                  {results.duration.toFixed(0)}ms
                </span>
              )}
            </div>
            <div className="p-6 max-h-[500px] overflow-y-auto">
              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-yellow-700 dark:text-yellow-400 text-sm">
                  {error}
                </div>
              )}

              {!results ? (
                <div className="text-center py-12 text-slate-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <p>&quot;보안 스캔 실행&quot; 버튼을 클릭하세요</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary */}
                  <div className="grid grid-cols-4 gap-3">
                    <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                      <div className="text-xl font-bold text-red-600">{results.summary.critical}</div>
                      <div className="text-xs text-red-600/80">Critical</div>
                    </div>
                    <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
                      <div className="text-xl font-bold text-orange-600">{results.summary.high}</div>
                      <div className="text-xs text-orange-600/80">High</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                      <div className="text-xl font-bold text-yellow-600">{results.summary.medium}</div>
                      <div className="text-xs text-yellow-600/80">Medium</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                      <div className="text-xl font-bold text-blue-600">0</div>
                      <div className="text-xs text-blue-600/80">False +</div>
                    </div>
                  </div>

                  {/* No Issues */}
                  {results.vulnerabilities.length === 0 && (
                    <div className="text-center py-8">
                      <svg className="w-12 h-12 mx-auto mb-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-green-600 font-medium">취약점이 발견되지 않았습니다!</p>
                    </div>
                  )}

                  {/* Vulnerabilities */}
                  {results.vulnerabilities.map((vuln: any, i: number) => (
                    <div key={i} className={`p-4 rounded-xl border-l-4 ${
                      vuln.severity === 'CRITICAL'
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-500'
                        : vuln.severity === 'HIGH'
                        ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-500'
                        : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <span className={`inline-block px-2 py-0.5 text-white text-xs font-bold rounded mb-2 ${
                            vuln.severity === 'CRITICAL' ? 'bg-red-600' :
                            vuln.severity === 'HIGH' ? 'bg-orange-500' : 'bg-yellow-500'
                          }`}>
                            {vuln.severity}
                          </span>
                          <h4 className="font-semibold text-slate-900 dark:text-white">{vuln.type}</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{vuln.message}</p>
                        </div>
                        <span className="text-xs text-slate-500 ml-2">Line {vuln.line}</span>
                      </div>
                      <div className="mt-3 flex items-center gap-3 flex-wrap">
                        {vuln.analyzer && (
                          <span className="text-xs px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded font-mono">
                            {vuln.analyzer}
                          </span>
                        )}
                        {vuln.cwe && (
                          <a href={`https://cwe.mitre.org/data/definitions/${vuln.cwe.split('-')[1]}.html`}
                             target="_blank"
                             rel="noopener noreferrer"
                             className="text-xs text-brand-600 hover:underline">
                            {vuln.cwe}
                          </a>
                        )}
                        {vuln.owasp && (
                          <span className="text-xs text-slate-500">
                            OWASP {vuln.owasp}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            전체 기능을 사용하려면 무료 체험을 시작하세요
          </p>
          <a href="#pricing" className="btn-primary inline-flex items-center gap-2">
            무료 체험 시작
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
