export interface Issue {
  id: string
  type: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
  confidence: number
  file: string
  line: number
  column: number
  message: string
  rule_id?: string
  cwe?: string
  owasp?: string
  evidence?: Record<string, unknown>
  code_snippet?: string  // Code snippet for LLM analysis
  language?: string      // Programming language
}

export interface ScanResult {
  scan_id: string
  status: string
  timestamp: string
  duration_ms: number
  files_scanned: number
  issues_count: number
  issues: Issue[]
  summary: Record<string, number>
  framework_detected?: string
}

export interface AnalyzerInfo {
  name: string
  description: string
  category: string
  owasp?: string
  cwe?: string[]
  languages: string[]
}
