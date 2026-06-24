module.exports = [
"[project]/frontend/src/lib/demoScanner.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Demo Scanner - Client-side vulnerability detection for demonstration
 * This runs entirely in the browser without a backend
 */ __turbopack_context__.s([
    "SAMPLE_VULNERABLE_CODE",
    ()=>SAMPLE_VULNERABLE_CODE,
    "scanCode",
    ()=>scanCode
]);
// Vulnerability patterns for demo detection
const VULNERABILITY_PATTERNS = [
    // SQL Injection
    {
        pattern: /execute\s*\(\s*["'`].*%s.*["'`]\s*%|execute\s*\(\s*f["']|\.format\s*\(.*\)|query\s*\(\s*["'`].*\+|cursor\.execute\s*\([^,]+\+/gi,
        type: 'SQL_INJECTION',
        severity: 'CRITICAL',
        message: 'Potential SQL Injection vulnerability detected. User input appears to be directly concatenated into SQL query.',
        cwe: 'CWE-89',
        owasp: 'A03:2021',
        analyzer: 'sqli_analyzer',
        languages: [
            'python',
            'javascript',
            'java',
            'php'
        ]
    },
    {
        pattern: /SELECT\s+.*\s+FROM\s+.*\s+WHERE\s+.*['"]\s*\+|SELECT.*FROM.*\$\{|SELECT.*FROM.*\$_/gi,
        type: 'SQL_INJECTION',
        severity: 'CRITICAL',
        message: 'SQL query with string concatenation detected. Use parameterized queries instead.',
        cwe: 'CWE-89',
        owasp: 'A03:2021',
        analyzer: 'sqli_analyzer',
        languages: [
            'python',
            'javascript',
            'java',
            'php'
        ]
    },
    // XSS
    {
        pattern: /innerHTML\s*=|document\.write\s*\(|\.html\s*\(\s*[^)]*\$|dangerouslySetInnerHTML/gi,
        type: 'XSS',
        severity: 'HIGH',
        message: 'Potential Cross-Site Scripting (XSS) vulnerability. Avoid using innerHTML with untrusted data.',
        cwe: 'CWE-79',
        owasp: 'A03:2021',
        analyzer: 'xss_analyzer',
        languages: [
            'javascript',
            'typescript'
        ]
    },
    {
        pattern: /\{\{\s*.*\s*\|\s*safe\s*\}\}|mark_safe\s*\(|Markup\s*\(/gi,
        type: 'XSS',
        severity: 'HIGH',
        message: 'Using safe/raw HTML output without proper sanitization.',
        cwe: 'CWE-79',
        owasp: 'A03:2021',
        analyzer: 'xss_analyzer',
        languages: [
            'python',
            'javascript'
        ]
    },
    // Command Injection
    {
        pattern: /os\.system\s*\(|subprocess\.call\s*\([^,]+shell\s*=\s*True|exec\s*\(\s*[^)]*\+|eval\s*\(\s*[^)]*\+|child_process\.exec\s*\(/gi,
        type: 'COMMAND_INJECTION',
        severity: 'CRITICAL',
        message: 'Potential command injection vulnerability. Avoid executing shell commands with user input.',
        cwe: 'CWE-78',
        owasp: 'A03:2021',
        analyzer: 'cmdi_analyzer',
        languages: [
            'python',
            'javascript',
            'java',
            'php'
        ]
    },
    // Path Traversal
    {
        pattern: /open\s*\([^)]*\+|\.\.\/|\.\.\\|file_get_contents\s*\(\s*\$|readFile\s*\([^)]*\+/gi,
        type: 'PATH_TRAVERSAL',
        severity: 'HIGH',
        message: 'Potential path traversal vulnerability. Validate and sanitize file paths.',
        cwe: 'CWE-22',
        owasp: 'A01:2021',
        analyzer: 'path_traversal_analyzer',
        languages: [
            'python',
            'javascript',
            'java',
            'php'
        ]
    },
    // Hardcoded Secrets
    {
        pattern: /password\s*=\s*["'][^"']+["']|api_key\s*=\s*["'][^"']+["']|secret\s*=\s*["'][^"']+["']|token\s*=\s*["'][A-Za-z0-9]{20,}["']/gi,
        type: 'HARDCODED_SECRET',
        severity: 'HIGH',
        message: 'Hardcoded credential or secret detected. Use environment variables instead.',
        cwe: 'CWE-798',
        owasp: 'A07:2021',
        analyzer: 'secrets_analyzer',
        languages: [
            'python',
            'javascript',
            'java',
            'go',
            'php'
        ]
    },
    // Insecure Deserialization
    {
        pattern: /pickle\.loads?\s*\(|yaml\.load\s*\([^)]*Loader|marshal\.loads?\s*\(|unserialize\s*\(/gi,
        type: 'INSECURE_DESERIALIZATION',
        severity: 'HIGH',
        message: 'Insecure deserialization detected. Use safe loading methods.',
        cwe: 'CWE-502',
        owasp: 'A08:2021',
        analyzer: 'deserialization_analyzer',
        languages: [
            'python',
            'php',
            'java'
        ]
    },
    // Weak Cryptography
    {
        pattern: /md5\s*\(|sha1\s*\(|DES\.|Blowfish|RC4/gi,
        type: 'WEAK_CRYPTO',
        severity: 'MEDIUM',
        message: 'Weak cryptographic algorithm detected. Use stronger algorithms like SHA-256 or AES.',
        cwe: 'CWE-327',
        owasp: 'A02:2021',
        analyzer: 'crypto_analyzer',
        languages: [
            'python',
            'javascript',
            'java',
            'php',
            'go'
        ]
    },
    // SSRF
    {
        pattern: /requests\.get\s*\([^)]*\+|fetch\s*\([^)]*\+|urllib\.request\.urlopen\s*\([^)]*\+|curl_exec/gi,
        type: 'SSRF',
        severity: 'HIGH',
        message: 'Potential Server-Side Request Forgery. Validate and whitelist URLs.',
        cwe: 'CWE-918',
        owasp: 'A10:2021',
        analyzer: 'ssrf_analyzer',
        languages: [
            'python',
            'javascript',
            'php',
            'java'
        ]
    },
    // Debug/Development code
    {
        pattern: /DEBUG\s*=\s*True|console\.log\s*\(|print\s*\(.*password|System\.out\.println/gi,
        type: 'DEBUG_CODE',
        severity: 'LOW',
        message: 'Debug or development code detected in production.',
        cwe: 'CWE-489',
        owasp: 'A05:2021',
        analyzer: 'code_quality_analyzer',
        languages: [
            'python',
            'javascript',
            'java'
        ]
    },
    // Missing input validation
    {
        pattern: /request\.GET\[|request\.POST\[|\$_GET\[|\$_POST\[|req\.body\.|req\.query\.|req\.params\./gi,
        type: 'MISSING_INPUT_VALIDATION',
        severity: 'MEDIUM',
        message: 'Direct use of user input detected. Ensure proper validation.',
        cwe: 'CWE-20',
        owasp: 'A03:2021',
        analyzer: 'input_validation_analyzer',
        languages: [
            'python',
            'php',
            'javascript'
        ]
    }
];
function generateId() {
    return 'demo_' + Math.random().toString(36).substring(2, 15);
}
function scanCode(code, language, filename) {
    const startTime = Date.now();
    const issues = [];
    const lines = code.split('\n');
    const analyzersUsed = new Set();
    // Scan each line
    lines.forEach((line, lineIndex)=>{
        VULNERABILITY_PATTERNS.forEach((vuln)=>{
            // Check if pattern applies to this language
            if (!vuln.languages.includes(language)) return;
            const matches = line.match(vuln.pattern);
            if (matches) {
                analyzersUsed.add(vuln.analyzer);
                issues.push({
                    id: generateId(),
                    type: vuln.type,
                    severity: vuln.severity,
                    confidence: 0.85 + Math.random() * 0.1,
                    file: filename,
                    line: lineIndex + 1,
                    column: line.indexOf(matches[0]) + 1,
                    message: vuln.message,
                    rule_id: `DEMO-${vuln.type}`,
                    cwe: vuln.cwe,
                    owasp: vuln.owasp,
                    code_snippet: getCodeSnippet(lines, lineIndex),
                    analyzer: vuln.analyzer
                });
            }
        });
    });
    const duration = Date.now() - startTime;
    // Calculate summary
    const summary = {
        CRITICAL: 0,
        HIGH: 0,
        MEDIUM: 0,
        LOW: 0,
        INFO: 0
    };
    issues.forEach((issue)=>{
        summary[issue.severity]++;
    });
    return {
        scan_id: generateId(),
        status: 'completed',
        timestamp: new Date().toISOString(),
        duration_ms: duration + Math.random() * 100,
        files_scanned: 1,
        issues_count: issues.length,
        issues,
        summary,
        analyzers_used: Array.from(analyzersUsed),
        target: filename,
        is_demo: true
    };
}
function getCodeSnippet(lines, lineIndex) {
    const start = Math.max(0, lineIndex - 2);
    const end = Math.min(lines.length, lineIndex + 3);
    const snippetLines = [];
    for(let i = start; i < end; i++){
        const marker = i === lineIndex ? '>>> ' : '    ';
        snippetLines.push(`${marker}${i + 1}: ${lines[i]}`);
    }
    return snippetLines.join('\n');
}
const SAMPLE_VULNERABLE_CODE = {
    python: `# Sample Python code with vulnerabilities
import os
import pickle
import sqlite3

def get_user(user_id):
    # SQL Injection vulnerability
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    query = "SELECT * FROM users WHERE id = '" + user_id + "'"
    cursor.execute(query)
    return cursor.fetchone()

def run_command(cmd):
    # Command Injection vulnerability
    os.system("ls " + cmd)

def load_data(data):
    # Insecure deserialization
    return pickle.loads(data)

# Hardcoded credentials
API_KEY = "sk-1234567890abcdefghij"
password = "admin123"

# Debug code
DEBUG = True
print("User password:", password)
`,
    javascript: `// Sample JavaScript code with vulnerabilities
const express = require('express');
const app = express();

// XSS vulnerability
app.get('/search', (req, res) => {
  const query = req.query.q;
  res.send('<h1>Results for: ' + query + '</h1>');
  document.innerHTML = query;
});

// SQL Injection
app.post('/user', async (req, res) => {
  const userId = req.body.id;
  const query = "SELECT * FROM users WHERE id = " + userId;
  db.query(query);
});

// Command Injection
const { exec } = require('child_process');
app.get('/ping', (req, res) => {
  exec('ping ' + req.query.host, (err, stdout) => {
    res.send(stdout);
  });
});

// Hardcoded secret
const API_SECRET = "supersecretkey12345678901234567890";

// Debug logging
console.log("Secret:", API_SECRET);
`,
    java: `// Sample Java code with vulnerabilities
import java.sql.*;
import java.io.*;

public class VulnerableApp {
    // Hardcoded password
    private static final String DB_PASSWORD = "admin123456";

    // SQL Injection vulnerability
    public User getUser(String userId) throws SQLException {
        Connection conn = DriverManager.getConnection(DB_URL);
        Statement stmt = conn.createStatement();
        String query = "SELECT * FROM users WHERE id = '" + userId + "'";
        ResultSet rs = stmt.executeQuery(query);
        return parseUser(rs);
    }

    // Path Traversal vulnerability
    public String readFile(String filename) throws IOException {
        String path = "/data/" + filename;
        BufferedReader reader = new BufferedReader(new FileReader(path));
        return reader.readLine();
    }

    // Weak cryptography
    public String hashPassword(String password) {
        MessageDigest md = MessageDigest.getInstance("MD5");
        return new String(md.digest(password.getBytes()));
    }

    // Debug output
    public void debug() {
        System.out.println("Password: " + DB_PASSWORD);
    }
}
`,
    php: `<?php
// Sample PHP code with vulnerabilities

// SQL Injection vulnerability
function getUser($id) {
    $query = "SELECT * FROM users WHERE id = '$id'";
    return mysql_query($query);
}

// Command Injection
function pingHost($host) {
    system("ping -c 4 " . $host);
}

// Path Traversal
function readConfig($file) {
    $content = file_get_contents("../config/" . $_GET['file']);
    return $content;
}

// XSS vulnerability
function displaySearch() {
    echo "<h1>Results for: " . $_GET['q'] . "</h1>";
}

// Insecure deserialization
function loadSession($data) {
    return unserialize($data);
}

// Hardcoded credentials
$db_password = "root123";
$api_key = "ak_live_1234567890abcdef";

// Debug mode
define('DEBUG', true);
?>
`,
    go: `package main

import (
    "crypto/md5"
    "database/sql"
    "fmt"
    "os/exec"
)

// Hardcoded secret
const API_KEY = "go_secret_key_12345678901234567890"

// SQL Injection vulnerability
func GetUser(db *sql.DB, userID string) (*User, error) {
    query := "SELECT * FROM users WHERE id = '" + userID + "'"
    row := db.QueryRow(query)
    // ...
}

// Command Injection
func RunCommand(input string) {
    cmd := exec.Command("sh", "-c", "echo " + input)
    cmd.Run()
}

// Weak cryptography
func HashPassword(password string) string {
    hash := md5.Sum([]byte(password))
    return fmt.Sprintf("%x", hash)
}

func main() {
    fmt.Println("API Key:", API_KEY)
}
`
};
}),
"[project]/frontend/src/app/scan/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ScanPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$dompurify$2f$dist$2f$purify$2e$es$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/dompurify/dist/purify.es.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$marked$2f$lib$2f$marked$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/marked/lib/marked.esm.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/lucide-react/dist/esm/icons/bot.js [app-ssr] (ecmascript) <export default as Bot>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/lucide-react/dist/esm/icons/copy.js [app-ssr] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/lucide-react/dist/esm/icons/refresh-cw.js [app-ssr] (ecmascript) <export default as RefreshCw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$thumbs$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ThumbsDown$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/lucide-react/dist/esm/icons/thumbs-down.js [app-ssr] (ecmascript) <export default as ThumbsDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$thumbs$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ThumbsUp$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/lucide-react/dist/esm/icons/thumbs-up.js [app-ssr] (ecmascript) <export default as ThumbsUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wand$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wand2$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/lucide-react/dist/esm/icons/wand-2.js [app-ssr] (ecmascript) <export default as Wand2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$demoScanner$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/src/lib/demoScanner.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
;
// Demo mode flag - set to true when backend is not available
const IS_DEMO_MODE = false;
const LLM_ADVISORY_PREF_KEY = 'securityscanner.llmAdvisoryOptIn';
const SCAN_PROFILE_OPTIONS = [
    {
        value: 'security_core',
        label: '보안 코어',
        description: '핵심 보안 취약점만 빠르게 탐지합니다.'
    },
    {
        value: 'security_extended',
        label: '보안 확장',
        description: '기본 권장값입니다. 보안 중심에 확장 룰을 포함합니다.'
    },
    {
        value: 'full',
        label: '전체',
        description: '보안과 품질/정책 분석기를 함께 실행합니다.'
    },
    {
        value: 'quality',
        label: '품질/정책',
        description: '보안 취약점보다 규칙 준수와 품질 점검에 집중합니다.'
    },
    {
        value: 'ci',
        label: 'CI',
        description: '자동화 파이프라인용 보수적 프로필입니다.'
    }
];
const LLM_MARKDOWN_ALLOWED_TAGS = [
    'p',
    'h1',
    'h2',
    'h3',
    'ul',
    'ol',
    'li',
    'strong',
    'em',
    'code',
    'pre',
    'a',
    'br',
    'blockquote'
];
const LLM_MARKDOWN_ALLOWED_ATTR = [
    'href',
    'class'
];
function renderLLMMarkdown(text) {
    const html = __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$marked$2f$lib$2f$marked$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["marked"].parse(text || '', {
        async: false,
        gfm: true,
        breaks: true
    });
    return __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$dompurify$2f$dist$2f$purify$2e$es$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].sanitize(html, {
        ALLOWED_TAGS: LLM_MARKDOWN_ALLOWED_TAGS,
        ALLOWED_ATTR: LLM_MARKDOWN_ALLOWED_ATTR,
        ALLOWED_URI_REGEXP: /^https?:/i
    });
}
function hasKorean(text) {
    return /[가-힣]/.test(text || '');
}
// Use same-origin by default so browser requests go through Next.js rewrites.
const API_BASE = ("TURBOPACK compile-time value", "") || '';
const STANDARD_FRONTEND_PORT = '5000';
const STANDARD_BACKEND_PORT = '8010';
function getUploadApiBase() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    if ("TURBOPACK compile-time truthy", 1) {
        return '';
    }
    //TURBOPACK unreachable
    ;
    const backendUrl = undefined;
}
async function readResponseErrorMessage(response, fallback) {
    const text = await response.text().catch(()=>'');
    const trimmedText = text.trim();
    if (!trimmedText) {
        return fallback;
    }
    const contentType = response.headers.get('content-type') || '';
    const shouldParseJson = contentType.includes('json') || trimmedText.startsWith('{') || trimmedText.startsWith('[');
    if (shouldParseJson) {
        try {
            const payload = JSON.parse(trimmedText);
            const detail = payload.detail;
            const message = payload.message;
            const error = payload.error;
            if (typeof detail === 'string' && detail.trim()) {
                return detail;
            }
            if (typeof message === 'string' && message.trim()) {
                return message;
            }
            if (typeof error === 'string' && error.trim()) {
                return error;
            }
        } catch  {
            return trimmedText;
        }
    }
    return trimmedText;
}
function buildScanInputSignature(mode, { profile = 'security_extended', targetPath = '', pastedCode = '', selectedLanguage = '', uploadedFiles = [], includeProjectContext = false, projectContextPath = '', enableLlmAdvisory = false }) {
    if (mode === 'path') {
        return `path:${profile}:${enableLlmAdvisory}:${targetPath.trim()}`;
    }
    if (mode === 'paste') {
        return `paste:${profile}:${selectedLanguage}:${includeProjectContext}:${enableLlmAdvisory}:${projectContextPath.trim()}:${pastedCode}`;
    }
    const fileSignature = uploadedFiles.map((file)=>`${file.name}:${file.size}:${file.lastModified}`).sort().join('|');
    return `upload:${profile}:${includeProjectContext}:${enableLlmAdvisory}:${projectContextPath.trim()}:${fileSignature}`;
}
function buildIssueReactKey(issue, index) {
    const parts = [
        issue.id,
        issue.type,
        issue.file,
        String(issue.line || 0),
        String(issue.column || 0),
        String(index)
    ].filter(Boolean);
    return parts.join(':');
}
function getScanModeLabel(mode) {
    switch(mode){
        case 'path':
            return '경로 스캔';
        case 'upload':
            return '파일 업로드';
        case 'paste':
            return '코드 붙여넣기';
        default:
            return '저장된 결과';
    }
}
function getAnalysisScopeLabel(scope) {
    switch(scope){
        case 'project':
            return '프로젝트 맥락';
        case 'snippet':
            return '파일 단위';
        default:
            return '분석 범위 미확인';
    }
}
function getScanProfileLabel(profile) {
    return SCAN_PROFILE_OPTIONS.find((option)=>option.value === profile)?.label || '보안 확장';
}
function getScanProfileDescription(profile) {
    return SCAN_PROFILE_OPTIONS.find((option)=>option.value === profile)?.description || SCAN_PROFILE_OPTIONS[1].description;
}
function getScanProfileBadgeClass(profile) {
    switch(profile){
        case 'security_core':
            return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300';
        case 'security_extended':
            return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
        case 'full':
            return 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300';
        case 'quality':
            return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
        case 'ci':
            return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
        default:
            return 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200';
    }
}
function getProjectContextReasonLabel(reason) {
    switch(reason){
        case 'directory_scan':
            return '디렉터리 전체를 기준으로 분석했습니다.';
        case 'single_file_near_manifest':
            return '단일 파일이지만 같은 폴더의 manifest를 함께 고려했습니다.';
        case 'single_file_with_siblings':
            return '단일 파일이지만 같은 폴더의 여러 소스 파일을 함께 고려했습니다.';
        case 'explicit_project_path':
            return '사용자가 지정한 프로젝트 경로를 기준으로 manifest와 주변 파일을 함께 분석했습니다.';
        case 'explicit_single_file_near_manifest':
            return '사용자가 지정한 파일 경로 주변의 manifest를 기준으로 프로젝트 맥락을 포함했습니다.';
        case 'explicit_single_file_with_siblings':
            return '사용자가 지정한 파일 경로 주변의 여러 소스를 기준으로 프로젝트 맥락을 포함했습니다.';
        case 'explicit_file_parent':
            return '사용자가 지정한 파일의 부모 디렉터리를 프로젝트 기준 경로로 사용했습니다.';
        case 'archive_bundle':
            return '압축 업로드 묶음을 하나의 프로젝트로 분석했습니다.';
        case 'multi_file_upload':
            return '여러 파일 업로드를 하나의 프로젝트로 분석했습니다.';
        case 'single_file_upload':
            return '단일 파일 업로드라 프로젝트 manifest는 제외했습니다.';
        case 'code_snippet':
            return '붙여넣은 코드만 분석했습니다.';
        default:
            return null;
    }
}
function updateHistoryAvailability(items, scanId, available) {
    return items.map((item)=>item.scan_id === scanId ? {
            ...item,
            available
        } : item);
}
function buildScanHistoryGroups(items) {
    const groups = new Map();
    for (const item of items){
        const key = item.target || '(대상 없음)';
        const existing = groups.get(key);
        if (existing) {
            existing.items.push(item);
            existing.totalIssues += item.issues_count;
            if (String(item.timestamp || '') > String(existing.latestTimestamp || '')) {
                existing.latestTimestamp = item.timestamp;
            }
            continue;
        }
        groups.set(key, {
            key,
            label: key,
            items: [
                item
            ],
            totalIssues: item.issues_count,
            latestTimestamp: item.timestamp
        });
    }
    return Array.from(groups.values());
}
function getLatestHistoryItem(items) {
    if (items.length === 0) {
        return null;
    }
    return items.reduce((latest, item)=>String(item.timestamp || '') > String(latest.timestamp || '') ? item : latest);
}
function ScanPage() {
    const fileInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [scanMode, setScanMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('paste');
    const [targetPath, setTargetPath] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [pastedCode, setPastedCode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$demoScanner$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SAMPLE_VULNERABLE_CODE"].python || '');
    const [selectedLanguage, setSelectedLanguage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('python');
    const [selectedProfile, setSelectedProfile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('security_extended');
    const [uploadedFiles, setUploadedFiles] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [generateSbom, setGenerateSbom] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [includeProjectContext, setIncludeProjectContext] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [projectContextPath, setProjectContextPath] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [enableLlmAdvisory, setEnableLlmAdvisory] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [llmAdvisoryPreferenceLoaded, setLlmAdvisoryPreferenceLoaded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isScanning, setIsScanning] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [scanProgress, setScanProgress] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [scanResult, setScanResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [scanResultSignature, setScanResultSignature] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loadedFromHistoryScanId, setLoadedFromHistoryScanId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [scanHistory, setScanHistory] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [scanRetentionDays, setScanRetentionDays] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [historyScanModeFilter, setHistoryScanModeFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [historyProfileFilter, setHistoryProfileFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [historyIssueFilter, setHistoryIssueFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [historyTargetQuery, setHistoryTargetQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [historySort, setHistorySort] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('latest');
    const [groupHistoryByTarget, setGroupHistoryByTarget] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [copiedCliGuide, setCopiedCliGuide] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const deferredHistoryTargetQuery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDeferredValue"])(historyTargetQuery);
    const handleOpenReport = async (scanId, severity)=>{
        try {
            const params = new URLSearchParams({
                format: 'html'
            });
            if (severity) params.set('severity', severity);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["openAuthenticatedDocument"])(`/api/v1/scan/report/${scanId}?${params.toString()}`);
        } catch (e) {
            setError(e instanceof Error ? e.message : '리포트를 여는 중 오류가 발생했습니다');
        }
    };
    const handleDownloadJsonReport = async (scanId)=>{
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadAuthenticatedFile"])(`/api/v1/scan/report/${scanId}?format=json`, `scan-report-${scanId}.json`);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'JSON 리포트 다운로드에 실패했습니다');
        }
    };
    const handleDownloadSbom = async (sbomId, scanId)=>{
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadSbomCycloneDx"])(sbomId, `sbom-${sbomId || scanId}.cdx.json`);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'SBOM 다운로드에 실패했습니다');
        }
    };
    // Real-time progress state
    const [currentFile, setCurrentFile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [filesScanned, setFilesScanned] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [totalFiles, setTotalFiles] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [elapsedTime, setElapsedTime] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const elapsedTimerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const scanStartTimeRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const currentInputSignature = buildScanInputSignature(scanMode, {
        profile: selectedProfile,
        targetPath,
        pastedCode,
        selectedLanguage,
        uploadedFiles,
        includeProjectContext,
        projectContextPath,
        enableLlmAdvisory
    });
    const isResultStale = Boolean(scanResult && scanResultSignature && scanResultSignature !== currentInputSignature && !isScanning);
    const shouldShowHistorySection = !IS_DEMO_MODE && (scanHistory.length > 0 || scanRetentionDays !== null || historyScanModeFilter !== 'all' || historyProfileFilter !== 'all' || historyIssueFilter !== 'all' || historySort !== 'latest' || historyTargetQuery.trim().length > 0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const saved = localStorage.getItem(LLM_ADVISORY_PREF_KEY);
        if (saved === 'true') {
            setEnableLlmAdvisory(true);
        } else if (saved === 'false') {
            setEnableLlmAdvisory(false);
        }
        setLlmAdvisoryPreferenceLoaded(true);
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!llmAdvisoryPreferenceLoaded) {
            return;
        }
        localStorage.setItem(LLM_ADVISORY_PREF_KEY, String(enableLlmAdvisory));
    }, [
        enableLlmAdvisory,
        llmAdvisoryPreferenceLoaded
    ]);
    const applyScanResult = (result, signature)=>{
        setScanResult(result);
        setScanResultSignature(signature);
        setLoadedFromHistoryScanId(null);
    };
    const loadRecentScans = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const params = new URLSearchParams({
            limit: '20',
            sort: historySort
        });
        if (historyScanModeFilter !== 'all') {
            params.set('scan_mode', historyScanModeFilter);
        }
        if (historyProfileFilter !== 'all') {
            params.set('profile', historyProfileFilter);
        }
        if (historyIssueFilter === 'with_issues') {
            params.set('has_issues', 'true');
        } else if (historyIssueFilter === 'clean_only') {
            params.set('has_issues', 'false');
        }
        if (deferredHistoryTargetQuery.trim()) {
            params.set('target_query', deferredHistoryTargetQuery.trim());
        }
        const response = await fetch(`${API_BASE}/api/v1/scan/recent?${params.toString()}`);
        if (!response.ok) {
            throw new Error('최근 스캔 기록을 불러오지 못했습니다');
        }
        const payload = await response.json();
        const items = Array.isArray(payload.items) ? payload.items : [];
        const retentionDays = typeof payload.policy?.retention_days === 'number' ? payload.policy.retention_days : null;
        setScanRetentionDays(retentionDays);
        setScanHistory(items);
        localStorage.setItem('scanHistory', JSON.stringify(items));
    }, [
        deferredHistoryTargetQuery,
        historyIssueFilter,
        historyProfileFilter,
        historyScanModeFilter,
        historySort
    ]);
    const updateHistoryWithFallbackItem = (historyItem)=>{
        setScanHistory((prev)=>{
            const updated = [
                historyItem,
                ...prev.filter((item)=>item.scan_id !== historyItem.scan_id)
            ].slice(0, 20);
            localStorage.setItem('scanHistory', JSON.stringify(updated));
            return updated;
        });
    };
    const handleLoadSavedResult = async (scanId)=>{
        try {
            setError(null);
            const response = await fetch(`${API_BASE}/api/v1/scan/result/${scanId}`);
            if (!response.ok) {
                const errData = await response.json().catch(()=>({}));
                if (response.status === 404) {
                    setScanHistory((prev)=>{
                        const updated = updateHistoryAvailability(prev, scanId, false);
                        localStorage.setItem('scanHistory', JSON.stringify(updated));
                        return updated;
                    });
                    throw new Error('서버에 저장된 결과를 찾지 못했습니다. 이 항목은 조회 불가로 표시했습니다.');
                }
                throw new Error(errData.detail || '저장된 스캔 결과를 불러오지 못했습니다');
            }
            const result = await response.json();
            setScanResult(result);
            setScanResultSignature(currentInputSignature);
            setLoadedFromHistoryScanId(scanId);
            setScanHistory((prev)=>{
                const updated = updateHistoryAvailability(prev, scanId, true);
                localStorage.setItem('scanHistory', JSON.stringify(updated));
                return updated;
            });
        } catch (e) {
            setError(e instanceof Error ? e.message : '저장된 스캔 결과를 불러오지 못했습니다');
        }
    };
    const handleDeleteSavedResult = async (scanId)=>{
        try {
            setError(null);
            const response = await fetch(`${API_BASE}/api/v1/scan/result/${scanId}`, {
                method: 'DELETE'
            });
            const payload = await response.json().catch(()=>({}));
            if (!response.ok) {
                throw new Error(payload.detail || '저장된 스캔 결과를 삭제하지 못했습니다');
            }
            setScanHistory((prev)=>{
                const updated = prev.filter((item)=>item.scan_id !== scanId);
                localStorage.setItem('scanHistory', JSON.stringify(updated));
                return updated;
            });
            if (scanResult?.scan_id === scanId) {
                setScanResult(null);
                setScanResultSignature(null);
                setLoadedFromHistoryScanId(null);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : '저장된 스캔 결과를 삭제하지 못했습니다');
        }
    };
    const handleDeleteSavedResults = async (scanIds)=>{
        const uniqueScanIds = Array.from(new Set(scanIds.filter(Boolean)));
        if (uniqueScanIds.length === 0) {
            return;
        }
        try {
            setError(null);
            const deleteResults = await Promise.allSettled(uniqueScanIds.map(async (scanId)=>{
                const response = await fetch(`${API_BASE}/api/v1/scan/result/${scanId}`, {
                    method: 'DELETE'
                });
                const payload = await response.json().catch(()=>({}));
                if (!response.ok) {
                    throw new Error(payload.detail || '저장된 스캔 결과를 삭제하지 못했습니다');
                }
                return scanId;
            }));
            const failed = deleteResults.filter((result)=>result.status === 'rejected');
            const deletedScanIds = deleteResults.filter((result)=>result.status === 'fulfilled').map((result)=>result.value);
            if (deletedScanIds.length > 0) {
                setScanHistory((prev)=>{
                    const updated = prev.filter((item)=>!deletedScanIds.includes(item.scan_id));
                    localStorage.setItem('scanHistory', JSON.stringify(updated));
                    return updated;
                });
                if (scanResult?.scan_id && deletedScanIds.includes(scanResult.scan_id)) {
                    setScanResult(null);
                    setScanResultSignature(null);
                    setLoadedFromHistoryScanId(null);
                }
            }
            if (failed.length > 0) {
                throw new Error(`선택한 스캔 ${uniqueScanIds.length}건 중 ${failed.length}건을 삭제하지 못했습니다`);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : '저장된 스캔 결과를 삭제하지 못했습니다');
        }
    };
    const handleDeleteHistoryGroup = async (group)=>{
        if (!window.confirm(`"${group.label}" 대상의 저장된 스캔 ${group.items.length}건을 모두 삭제하시겠습니까?`)) {
            return;
        }
        await handleDeleteSavedResults(group.items.map((item)=>item.scan_id));
    };
    const handleCleanupExpiredHistory = async ()=>{
        try {
            setError(null);
            const response = await fetch(`${API_BASE}/api/v1/scan/recent/cleanup`, {
                method: 'POST'
            });
            const payload = await response.json().catch(()=>({}));
            if (!response.ok) {
                throw new Error(payload.detail || '만료된 스캔 기록을 정리하지 못했습니다');
            }
            await loadRecentScans();
        } catch (e) {
            setError(e instanceof Error ? e.message : '만료된 스캔 기록을 정리하지 못했습니다');
        }
    };
    const renderHistoryRow = (item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-sm font-medium text-slate-900 dark:text-white truncate max-w-xs",
                            children: item.target
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 689,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-2 flex flex-wrap items-center gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200",
                                    children: getScanModeLabel(item.scan_mode)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 693,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `rounded px-2 py-0.5 text-[11px] font-medium ${getScanProfileBadgeClass(item.profile)}`,
                                    children: getScanProfileLabel(item.profile)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 696,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `rounded px-2 py-0.5 text-[11px] font-medium ${item.analysis_scope === 'project' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`,
                                    children: getAnalysisScopeLabel(item.analysis_scope)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 699,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "font-mono text-[11px] text-slate-500 dark:text-slate-400",
                                    children: item.scan_id
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 706,
                                    columnNumber: 11
                                }, this),
                                item.available === false && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
                                    children: "조회 불가"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 710,
                                    columnNumber: 13
                                }, this),
                                scanResult?.scan_id === item.scan_id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "rounded bg-cyan-100 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
                                    children: "현재 표시 중"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 715,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 692,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-2 text-xs text-slate-500",
                            children: [
                                new Date(item.timestamp).toLocaleString('ko-KR'),
                                " · ",
                                item.files_scanned,
                                " 파일"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 720,
                            columnNumber: 9
                        }, this),
                        item.project_context_applied && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-1 text-xs text-violet-600 dark:text-violet-300",
                            children: getProjectContextReasonLabel(item.project_context_reason) || '프로젝트 manifest와 주변 파일을 함께 고려했습니다.'
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 724,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 688,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center gap-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `px-2 py-1 rounded text-xs font-medium ${item.issues_count === 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`,
                            children: item.issues_count === 0 ? '안전' : `${item.issues_count}개 취약점`
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 730,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>void handleLoadSavedResult(item.scan_id),
                            disabled: item.available === false,
                            className: "rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700",
                            children: "결과 다시 보기"
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 737,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>void handleOpenReport(item.scan_id),
                            disabled: item.available === false,
                            className: "rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200",
                            children: "리포트 열기"
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 745,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>void handleDeleteSavedResult(item.scan_id),
                            className: "rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30",
                            children: "삭제"
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 753,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 729,
                    columnNumber: 7
                }, this)
            ]
        }, item.scan_id, true, {
            fileName: "[project]/frontend/src/app/scan/page.tsx",
            lineNumber: 684,
            columnNumber: 5
        }, this);
    // Load scan history from server, fallback to local cache only if request fails.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        void loadRecentScans().catch(()=>{
            const saved = localStorage.getItem('scanHistory');
            if (saved) {
                try {
                    setScanHistory(JSON.parse(saved));
                } catch (e) {
                    console.error('Failed to load scan history:', e);
                }
            }
        });
    }, [
        loadRecentScans
    ]);
    // Refresh history from server when a new scan completes. Fallback to local cache if needed.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (scanResult) {
            const historyItem = {
                scan_id: scanResult.scan_id,
                timestamp: scanResult.timestamp,
                target: scanResult.target || (scanMode === 'paste' ? 'Code snippet' : 'Uploaded files'),
                issues_count: scanResult.issues_count,
                files_scanned: scanResult.files_scanned,
                scan_mode: scanMode,
                profile: scanResult.profile || selectedProfile,
                available: true,
                analysis_scope: scanResult.analysis_scope,
                project_context_applied: scanResult.project_context_applied,
                project_context_reason: scanResult.project_context_reason,
                project_context_root: scanResult.project_context_root
            };
            void loadRecentScans().catch(()=>{
                updateHistoryWithFallbackItem(historyItem);
            });
        }
    }, [
        loadRecentScans,
        scanResult,
        scanMode,
        selectedProfile
    ]);
    const handlePathScan = async ()=>{
        if (!targetPath.trim()) {
            setError('스캔할 경로를 입력하세요');
            return;
        }
        const scanSignature = buildScanInputSignature('path', {
            targetPath,
            profile: selectedProfile,
            enableLlmAdvisory
        });
        // Demo mode - path scan not supported
        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
        ;
        setIsScanning(true);
        setError(null);
        setScanProgress(0);
        setScanResult(null);
        setCurrentFile('');
        setFilesScanned(0);
        setTotalFiles(0);
        setElapsedTime(0);
        // Start elapsed time counter
        scanStartTimeRef.current = Date.now();
        elapsedTimerRef.current = setInterval(()=>{
            setElapsedTime(Math.floor((Date.now() - scanStartTimeRef.current) / 1000));
        }, 100);
        try {
            // Use streaming endpoint for real-time progress
            const response = await fetch(`${API_BASE}/api/v1/scan/path/stream`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    path: targetPath,
                    profile: selectedProfile,
                    llm_advisory: enableLlmAdvisory,
                    recursive: true,
                    include_patterns: [
                        '*.py',
                        '*.js',
                        '*.ts',
                        '*.java',
                        '*.go',
                        '*.xml'
                    ],
                    generate_sbom: generateSbom
                })
            });
            if (!response.ok) {
                const errData = await response.json();
                const detail = String(errData.detail || '');
                if (detail.startsWith('Path not found on server:')) {
                    throw new Error('서버에서 해당 경로를 찾을 수 없습니다. 브라우저에서 접속 중인 다른 PC의 로컬 C: 경로는 직접 스캔할 수 없습니다. 파일 업로드를 사용하세요. 백엔드가 Docker라면 컨테이너 내부 경로나 마운트된 볼륨 경로만 스캔할 수 있습니다.');
                }
                throw new Error(detail || 'Scan failed');
            }
            // Read SSE stream
            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            if (!reader) {
                throw new Error('Stream not available');
            }
            let buffer = '';
            while(true){
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, {
                    stream: true
                });
                // Process complete SSE messages
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || ''; // Keep incomplete message in buffer
                for (const line of lines){
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            switch(data.event){
                                case 'start':
                                    setTotalFiles(data.total_files);
                                    break;
                                case 'progress':
                                    setCurrentFile(data.current_file);
                                    setFilesScanned(data.files_scanned);
                                    setScanProgress(data.progress_percent);
                                    break;
                                case 'file_error':
                                    console.warn(`File error: ${data.file}`, data.error);
                                    break;
                                case 'complete':
                                    setScanProgress(100);
                                    applyScanResult(data.result, scanSignature);
                                    break;
                            }
                        } catch (parseError) {
                            console.error('Failed to parse SSE data:', parseError);
                        }
                    }
                }
            }
        } catch (e) {
            setError(e.message || '스캔 중 오류가 발생했습니다');
        } finally{
            // Stop elapsed timer
            if (elapsedTimerRef.current) {
                clearInterval(elapsedTimerRef.current);
                elapsedTimerRef.current = null;
            }
            setIsScanning(false);
        }
    };
    const handleCodeScan = async ()=>{
        if (!pastedCode.trim()) {
            setError('스캔할 코드를 입력하세요');
            return;
        }
        if (includeProjectContext && !projectContextPath.trim()) {
            setError('프로젝트 맥락을 포함하려면 서버 기준 프로젝트 경로를 입력하세요');
            return;
        }
        const scanSignature = buildScanInputSignature('paste', {
            profile: selectedProfile,
            pastedCode,
            selectedLanguage,
            includeProjectContext,
            projectContextPath,
            enableLlmAdvisory
        });
        setIsScanning(true);
        setError(null);
        setScanResult(null);
        setElapsedTime(0);
        // Start elapsed time counter
        scanStartTimeRef.current = Date.now();
        elapsedTimerRef.current = setInterval(()=>{
            setElapsedTime(Math.floor((Date.now() - scanStartTimeRef.current) / 1000));
        }, 100);
        try {
            // Demo mode - use client-side scanner
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const response = await fetch(`${API_BASE}/api/v1/scan/code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    code: pastedCode,
                    profile: selectedProfile,
                    language: selectedLanguage,
                    filename: `code.${selectedLanguage === 'python' ? 'py' : selectedLanguage === 'javascript' ? 'js' : selectedLanguage}`,
                    include_project_context: includeProjectContext,
                    project_context_path: includeProjectContext ? projectContextPath.trim() : null,
                    llm_advisory: enableLlmAdvisory
                })
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || 'Scan failed');
            }
            const result = await response.json();
            applyScanResult(result, scanSignature);
        } catch (e) {
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            else {
                setError(e.message || '스캔 중 오류가 발생했습니다');
            }
        } finally{
            // Stop elapsed timer
            if (elapsedTimerRef.current) {
                clearInterval(elapsedTimerRef.current);
                elapsedTimerRef.current = null;
            }
            setIsScanning(false);
        }
    };
    const handleFileUpload = async ()=>{
        if (uploadedFiles.length === 0) {
            setError('업로드할 파일을 선택하세요');
            return;
        }
        if (includeProjectContext && !projectContextPath.trim()) {
            setError('프로젝트 맥락을 포함하려면 서버 기준 프로젝트 경로를 입력하세요');
            return;
        }
        const scanSignature = buildScanInputSignature('upload', {
            profile: selectedProfile,
            uploadedFiles,
            includeProjectContext,
            projectContextPath,
            enableLlmAdvisory
        });
        setIsScanning(true);
        setError(null);
        setScanResult(null);
        setElapsedTime(0);
        // Start elapsed time counter
        scanStartTimeRef.current = Date.now();
        elapsedTimerRef.current = setInterval(()=>{
            setElapsedTime(Math.floor((Date.now() - scanStartTimeRef.current) / 1000));
        }, 100);
        try {
            // Demo mode - read files and scan locally
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const formData = new FormData();
            uploadedFiles.forEach((file)=>{
                formData.append('files', file);
            });
            formData.append('profile', selectedProfile);
            formData.append('generate_sbom', String(generateSbom));
            formData.append('llm_advisory', String(enableLlmAdvisory));
            formData.append('include_project_context', String(includeProjectContext));
            if (includeProjectContext) {
                formData.append('project_context_path', projectContextPath.trim());
            }
            const response = await fetch(`${getUploadApiBase()}/api/v1/scan/upload`, {
                method: 'POST',
                body: formData
            });
            if (!response.ok) {
                throw new Error(await readResponseErrorMessage(response, 'Upload scan failed'));
            }
            const result = await response.json();
            applyScanResult(result, scanSignature);
        } catch (e) {
            setError(e.message || '파일 스캔 중 오류가 발생했습니다');
        } finally{
            // Stop elapsed timer
            if (elapsedTimerRef.current) {
                clearInterval(elapsedTimerRef.current);
                elapsedTimerRef.current = null;
            }
            setIsScanning(false);
        }
    };
    const handleFileDrop = (e)=>{
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        setUploadedFiles((prev)=>[
                ...prev,
                ...files
            ]);
    };
    const handleCopyCliGuide = async ()=>{
        const installCommand = 'pip install "securityscanner[server]"';
        try {
            await navigator.clipboard.writeText(installCommand);
            setCopiedCliGuide(true);
            setTimeout(()=>setCopiedCliGuide(false), 2000);
        } catch (copyError) {
            console.error('Failed to copy CLI install command:', copyError);
            setError('CLI 설치 명령 복사에 실패했습니다. 수동으로 복사해주세요: pip install "securityscanner[server]"');
        }
    };
    const severityColors = {
        CRITICAL: 'bg-red-600 text-white',
        HIGH: 'bg-orange-500 text-white',
        MEDIUM: 'bg-yellow-500 text-black',
        LOW: 'bg-blue-500 text-white',
        INFO: 'bg-gray-500 text-white'
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-slate-50 dark:bg-slate-900 pt-16 lg:pt-20",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
            children: [
                IS_DEMO_MODE && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-2xl",
                                children: "!"
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1145,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "font-semibold text-amber-800 dark:text-amber-400",
                                        children: "데모 모드로 실행 중"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1147,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm text-amber-700 dark:text-amber-500 mt-1",
                                        children: [
                                            "백엔드 서버 없이 브라우저에서 클라이언트 사이드 분석만 수행합니다.",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: ' "코드 붙여넣기"'
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1152,
                                                columnNumber: 19
                                            }, this),
                                            " 또는 ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: '"파일 업로드"'
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1152,
                                                columnNumber: 60
                                            }, this),
                                            "를 사용해 실제 취약점 탐지를 테스트해보세요."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1150,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-amber-600 dark:text-amber-600 mt-2",
                                        children: "지원 취약점: SQL Injection, XSS, Command Injection, Path Traversal, Hardcoded Secrets 등 10+"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1154,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1146,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 1144,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1143,
                    columnNumber: 11
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            className: "text-2xl font-bold text-slate-900 dark:text-white",
                            children: "Security Scan"
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1164,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-sm text-slate-500 dark:text-slate-400",
                            children: "Scan files, directories or code for vulnerabilities"
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1167,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1163,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-6 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-4 text-sm text-slate-700 shadow-sm",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-col gap-3 md:flex-row md:items-center md:justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "font-semibold text-slate-900",
                                        children: "코드 반출 없이 검사하려면 로컬 CLI 또는 GitLab Runner를 사용하세요"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1174,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 text-slate-600",
                                        children: "브라우저 업로드 없이도 고객 환경에서 직접 스캔하고, SaaS에는 메타데이터 결과만 전송할 수 있습니다."
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1175,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 font-mono text-xs text-slate-700",
                                        children: 'pip install "securityscanner[server]"'
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1178,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1173,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleCopyCliGuide,
                                className: "inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700",
                                children: copiedCliGuide ? '설치 명령 복사됨' : 'CLI 설치 명령 복사'
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1180,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 1172,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1171,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 mb-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex border-b border-slate-200 dark:border-slate-700",
                            children: [
                                {
                                    id: 'path',
                                    label: '경로 스캔',
                                    icon: '/'
                                },
                                {
                                    id: 'upload',
                                    label: '파일 업로드',
                                    icon: '+'
                                },
                                {
                                    id: 'paste',
                                    label: '코드 붙여넣기',
                                    icon: '<>'
                                }
                            ].map((tab)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setScanMode(tab.id),
                                    className: `flex-1 px-4 py-3 text-sm font-medium transition-colors ${scanMode === tab.id ? 'text-cyan-600 border-b-2 border-cyan-600 bg-cyan-50 dark:bg-cyan-900/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mr-2",
                                            children: tab.icon
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1206,
                                            columnNumber: 17
                                        }, this),
                                        tab.label
                                    ]
                                }, tab.id, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1197,
                                    columnNumber: 15
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1191,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/40",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-sm font-medium text-slate-700 dark:text-slate-300",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "mb-2 block",
                                                    children: "분석 프로필"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1215,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    value: selectedProfile,
                                                    onChange: (event)=>setSelectedProfile(event.target.value),
                                                    className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
                                                    children: SCAN_PROFILE_OPTIONS.map((option)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: option.value,
                                                            children: option.label
                                                        }, option.value, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1222,
                                                            columnNumber: 21
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1216,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1214,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-2 text-xs text-slate-500 dark:text-slate-400",
                                            children: getScanProfileDescription(selectedProfile)
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1228,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "checkbox",
                                                    checked: enableLlmAdvisory,
                                                    onChange: (event)=>setEnableLlmAdvisory(event.target.checked),
                                                    className: "mt-0.5 h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1232,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "block font-medium text-slate-700 dark:text-slate-200",
                                                            children: "AI FP advisory"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1239,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "block text-xs text-slate-500 dark:text-slate-400",
                                                            children: "deepseek-r1 로컬 모델이 각 finding의 오탐 가능성을 참고 의견으로만 표시합니다. 탐지 수와 severity는 바꾸지 않습니다."
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1240,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1238,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1231,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1213,
                                    columnNumber: 13
                                }, this),
                                scanMode === 'path' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4",
                                    children: ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                        className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2",
                                                        children: "스캔할 디렉터리 또는 파일 경로"
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1274,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex gap-3",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                type: "text",
                                                                value: targetPath,
                                                                onChange: (e)=>setTargetPath(e.target.value),
                                                                placeholder: "C:\\projects\\my-app 또는 /home/user/project",
                                                                className: "flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                                            }, void 0, false, {
                                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                lineNumber: 1278,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                onClick: handlePathScan,
                                                                disabled: isScanning,
                                                                className: "px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors",
                                                                children: isScanning ? '스캔 중...' : '스캔 시작'
                                                            }, void 0, false, {
                                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                lineNumber: 1285,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1277,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1273,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500 dark:text-slate-400",
                                                children: "* 서버가 직접 접근 가능한 경로만 스캔합니다. 현재처럼 Docker 백엔드라면 컨테이너 내부 경로나 마운트된 볼륨 경로만 가능합니다. 로컬 PC의 C: 경로는 파일 업로드를 사용하세요."
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1294,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                        type: "checkbox",
                                                        checked: generateSbom,
                                                        onChange: (e)=>setGenerateSbom(e.target.checked),
                                                        className: "h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1298,
                                                        columnNumber: 23
                                                    }, this),
                                                    "CycloneDX SBOM 함께 생성"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1297,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1249,
                                    columnNumber: 15
                                }, this),
                                scanMode === 'upload' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            onDrop: handleFileDrop,
                                            onDragOver: (e)=>e.preventDefault(),
                                            onClick: ()=>fileInputRef.current?.click(),
                                            className: "border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-cyan-500 transition-colors",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    ref: fileInputRef,
                                                    type: "file",
                                                    multiple: true,
                                                    onChange: (e)=>setUploadedFiles(Array.from(e.target.files || [])),
                                                    className: "hidden",
                                                    accept: ".py,.js,.ts,.java,.go,.rb,.php,.cs,.cpp,.c,.h"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1320,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                    className: "w-12 h-12 mx-auto text-slate-400 mb-4",
                                                    fill: "none",
                                                    stroke: "currentColor",
                                                    viewBox: "0 0 24 24",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                        strokeLinecap: "round",
                                                        strokeLinejoin: "round",
                                                        strokeWidth: 2,
                                                        d: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1329,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1328,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-slate-600 dark:text-slate-400",
                                                    children: "파일을 드래그하거나 클릭해서 선택"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1331,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-slate-400 mt-2",
                                                    children: ".py, .js, .ts, .java, .go 등 지원"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1334,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1314,
                                            columnNumber: 17
                                        }, this),
                                        uploadedFiles.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm font-medium text-slate-700 dark:text-slate-300",
                                                    children: [
                                                        "선택된 파일 (",
                                                        uploadedFiles.length,
                                                        "개)"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1341,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "max-h-32 overflow-y-auto space-y-1",
                                                    children: uploadedFiles.map((file, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-sm text-slate-600 dark:text-slate-400 truncate",
                                                                    children: file.name
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1347,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    onClick: ()=>setUploadedFiles((prev)=>prev.filter((_, i)=>i !== idx)),
                                                                    className: "text-red-500 hover:text-red-700",
                                                                    children: "삭제"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1348,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, idx, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1346,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1344,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: handleFileUpload,
                                                    disabled: isScanning,
                                                    className: "w-full px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors",
                                                    children: isScanning ? '스캔 중...' : '업로드 후 스캔'
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1357,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            type: "checkbox",
                                                            checked: generateSbom,
                                                            onChange: (e)=>setGenerateSbom(e.target.checked),
                                                            className: "h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1365,
                                                            columnNumber: 23
                                                        }, this),
                                                        "아카이브 업로드 시 CycloneDX SBOM 생성"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1364,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            type: "checkbox",
                                                            checked: includeProjectContext,
                                                            onChange: (e)=>setIncludeProjectContext(e.target.checked),
                                                            className: "h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1374,
                                                            columnNumber: 23
                                                        }, this),
                                                        "단일 업로드에도 프로젝트 맥락 포함"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1373,
                                                    columnNumber: 21
                                                }, this),
                                                includeProjectContext && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "block text-sm font-medium text-slate-700 dark:text-slate-300",
                                                            children: "프로젝트 기준 경로"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1384,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            type: "text",
                                                            value: projectContextPath,
                                                            onChange: (e)=>setProjectContextPath(e.target.value),
                                                            placeholder: "C:\\\\dev\\\\analyzer\\\\data\\\\test4",
                                                            className: "w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1387,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-xs text-slate-500 dark:text-slate-400",
                                                            children: "서버가 접근 가능한 프로젝트 경로를 입력하면, 업로드한 파일과 함께 같은 경로의 manifest와 주변 파일까지 고려해 dependency, license, duplication 규칙을 같이 계산합니다."
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1394,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1383,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1340,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1313,
                                    columnNumber: 15
                                }, this),
                                scanMode === 'paste' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex gap-4 items-end",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2",
                                                            children: "언어 선택"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1409,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                            value: selectedLanguage,
                                                            onChange: (e)=>setSelectedLanguage(e.target.value),
                                                            className: "w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "python",
                                                                    children: "Python"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1417,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "javascript",
                                                                    children: "JavaScript"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1418,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "typescript",
                                                                    children: "TypeScript"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1419,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "java",
                                                                    children: "Java"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1420,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "go",
                                                                    children: "Go"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1421,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "php",
                                                                    children: "PHP"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1422,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "ruby",
                                                                    children: "Ruby"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1423,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "csharp",
                                                                    children: "C#"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1424,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1412,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1408,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>{
                                                        const sampleCode = __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$src$2f$lib$2f$demoScanner$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["SAMPLE_VULNERABLE_CODE"][selectedLanguage];
                                                        if (sampleCode) {
                                                            setPastedCode(sampleCode);
                                                        }
                                                    },
                                                    className: "px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg transition-colors whitespace-nowrap",
                                                    children: "샘플 코드 로드"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1427,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1407,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2",
                                                    children: "코드 입력"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1440,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "mb-3 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs text-slate-700 dark:border-cyan-900/50 dark:bg-cyan-950/30 dark:text-slate-300",
                                                    children: [
                                                        "첫 테스트는 샘플 코드가 자동 입력됩니다. 바로 ",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-semibold",
                                                            children: "코드 스캔"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1444,
                                                            columnNumber: 48
                                                        }, this),
                                                        "을 누르면 결과와 리포트 버튼을 확인할 수 있습니다."
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1443,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "mb-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            type: "checkbox",
                                                            checked: includeProjectContext,
                                                            onChange: (e)=>setIncludeProjectContext(e.target.checked),
                                                            className: "h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1447,
                                                            columnNumber: 21
                                                        }, this),
                                                        "코드 붙여넣기에도 프로젝트 맥락 포함"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1446,
                                                    columnNumber: 19
                                                }, this),
                                                includeProjectContext && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mb-3 space-y-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "block text-sm font-medium text-slate-700 dark:text-slate-300",
                                                            children: "프로젝트 기준 경로"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1457,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            type: "text",
                                                            value: projectContextPath,
                                                            onChange: (e)=>setProjectContextPath(e.target.value),
                                                            placeholder: "C:\\\\dev\\\\analyzer\\\\data\\\\test4",
                                                            className: "w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1460,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-xs text-slate-500 dark:text-slate-400",
                                                            children: "붙여넣은 코드만 검사하면 파일 단위 규칙만 적용됩니다. 이 경로를 함께 지정하면 서버가 같은 프로젝트의 manifest와 주변 파일을 같이 분석합니다."
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1467,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1456,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                    value: pastedCode,
                                                    onChange: (e)=>setPastedCode(e.target.value),
                                                    placeholder: "스캔할 코드를 여기에 붙여넣으세요...",
                                                    rows: 12,
                                                    className: "w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-900 text-green-400 font-mono text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1472,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1439,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: handleCodeScan,
                                            disabled: isScanning,
                                            className: "w-full px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition-colors",
                                            children: isScanning ? '스캔 중...' : '코드 스캔'
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1480,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1406,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1212,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1190,
                    columnNumber: 9
                }, this),
                isScanning && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1499,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-sm font-medium text-slate-700 dark:text-slate-300",
                                                        children: "보안 스캔 진행 중..."
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1501,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs text-slate-500 dark:text-slate-400",
                                                        children: [
                                                            filesScanned,
                                                            " / ",
                                                            totalFiles,
                                                            " 파일 완료"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1504,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1500,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1498,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-right",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-2xl font-mono font-bold text-cyan-600 dark:text-cyan-400",
                                                children: [
                                                    Math.floor(elapsedTime / 60).toString().padStart(2, '0'),
                                                    ":",
                                                    (elapsedTime % 60).toString().padStart(2, '0')
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1510,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500",
                                                children: "경과 시간"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1514,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1509,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1497,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex justify-between text-xs text-slate-500",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "진행률"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1521,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    scanProgress,
                                                    "%"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1522,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1520,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-300",
                                            style: {
                                                width: `${scanProgress}%`
                                            }
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1525,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1524,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1519,
                                columnNumber: 15
                            }, this),
                            currentFile && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-slate-500 dark:text-slate-400 mb-1",
                                        children: "현재 스캔 중인 파일:"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1535,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm font-mono text-slate-700 dark:text-slate-300 truncate",
                                        children: currentFile
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1538,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1534,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-3 gap-3 pt-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-lg font-bold text-slate-900 dark:text-white",
                                                children: filesScanned
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1547,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500",
                                                children: "스캔 완료"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1548,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1546,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-lg font-bold text-slate-900 dark:text-white",
                                                children: totalFiles - filesScanned
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1551,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500",
                                                children: "남은 파일"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1552,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1550,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-lg font-bold text-slate-900 dark:text-white",
                                                children: filesScanned > 0 && elapsedTime > 0 ? Math.round(filesScanned / elapsedTime * 10) / 10 : '-'
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1555,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500",
                                                children: "파일/초"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1561,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1554,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1545,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 1495,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1494,
                    columnNumber: 11
                }, this),
                error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                className: "w-5 h-5 text-red-500",
                                fill: "none",
                                stroke: "currentColor",
                                viewBox: "0 0 24 24",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    strokeLinecap: "round",
                                    strokeLinejoin: "round",
                                    strokeWidth: 2,
                                    d: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1573,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1572,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-red-700 dark:text-red-400",
                                children: error
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 1575,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 1571,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1570,
                    columnNumber: 11
                }, this),
                scanResult && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between mb-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "text-lg font-semibold text-slate-900 dark:text-white",
                                            children: "스캔 결과 요약"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1586,
                                            columnNumber: 17
                                        }, this),
                                        scanResult.is_demo && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-medium rounded-full",
                                            children: "DEMO 결과"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1590,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1585,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mb-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-1 md:flex-row md:flex-wrap md:items-center md:gap-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "스캔 ID: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono text-slate-900 dark:text-white",
                                                        children: scanResult.scan_id
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1598,
                                                        columnNumber: 28
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1597,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "시각: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-slate-900 dark:text-white",
                                                        children: new Date(scanResult.timestamp).toLocaleString('ko-KR')
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1601,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1600,
                                                columnNumber: 19
                                            }, this),
                                            scanResult.target && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "대상: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-slate-900 dark:text-white",
                                                        children: scanResult.target
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1605,
                                                        columnNumber: 27
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1604,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "프로필: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `rounded px-2 py-0.5 text-xs font-semibold ${getScanProfileBadgeClass(scanResult.profile)}`,
                                                        children: getScanProfileLabel(scanResult.profile)
                                                    }, void 0, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1609,
                                                        columnNumber: 26
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1608,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1596,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1595,
                                    columnNumber: 15
                                }, this),
                                isResultStale && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300",
                                    children: "현재 보이는 결과는 이전 입력 기준입니다. 파일, 경로 또는 코드를 변경했으므로 다시 스캔해야 최신 결과가 반영됩니다."
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1614,
                                    columnNumber: 17
                                }, this),
                                loadedFromHistoryScanId === scanResult.scan_id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mb-4 rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-900 dark:border-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-100",
                                    children: "저장된 스캔 결과를 다시 불러왔습니다. 이 결과는 현재 입력이 아니라 선택한 스캔 ID 기준입니다."
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1619,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: `mb-4 rounded-lg border px-4 py-3 text-sm ${scanResult.analysis_scope === 'project' ? 'border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-800 dark:bg-violet-900/20 dark:text-violet-100' : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300'}`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap items-center gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `rounded-full px-2.5 py-1 text-xs font-semibold ${getScanProfileBadgeClass(scanResult.profile)}`,
                                                    children: getScanProfileLabel(scanResult.profile)
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1629,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold dark:bg-slate-900/40",
                                                    children: getAnalysisScopeLabel(scanResult.analysis_scope)
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1632,
                                                    columnNumber: 19
                                                }, this),
                                                scanResult.project_context_applied ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "이 결과는 대상 파일만이 아니라 같은 디렉터리 또는 업로드 묶음의 manifest와 주변 소스를 함께 본 결과입니다."
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1636,
                                                    columnNumber: 21
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "이 결과는 현재 파일 또는 코드 조각만 기준으로 분석했습니다. 프로젝트 manifest 기반 규칙은 제외될 수 있습니다."
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1640,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1628,
                                            columnNumber: 17
                                        }, this),
                                        (scanResult.project_context_reason || scanResult.project_context_root) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mt-2 text-xs",
                                            children: [
                                                scanResult.project_context_reason && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    children: getProjectContextReasonLabel(scanResult.project_context_reason)
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1648,
                                                    columnNumber: 23
                                                }, this),
                                                scanResult.project_context_root && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "mt-1 break-all",
                                                    children: [
                                                        "프로젝트 기준 경로: ",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-mono",
                                                            children: scanResult.project_context_root
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1652,
                                                            columnNumber: 37
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1651,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1646,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1623,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-2 md:grid-cols-4 gap-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-2xl font-bold text-slate-900 dark:text-white",
                                                    children: scanResult.files_scanned
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1660,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-500",
                                                    children: "스캔한 파일"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1661,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1659,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-2xl font-bold text-red-600",
                                                    children: scanResult.issues_count
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1664,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-500",
                                                    children: "발견된 취약점"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1665,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1663,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-2xl font-bold text-slate-900 dark:text-white",
                                                    children: [
                                                        (scanResult.duration_ms / 1000).toFixed(2),
                                                        "s"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1668,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-500",
                                                    children: "소요 시간"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1669,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1667,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-2xl font-bold text-cyan-600",
                                                    children: scanResult.analyzers_used?.length || 0
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1672,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm text-slate-500",
                                                    children: "사용된 분석기"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1673,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1671,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1658,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-4 flex flex-wrap gap-2",
                                    children: Object.entries(scanResult.summary).map(([severity, count])=>count > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: `px-3 py-1 rounded-full text-sm font-medium ${severityColors[severity]}`,
                                            children: [
                                                severity,
                                                ": ",
                                                count
                                            ]
                                        }, severity, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1681,
                                            columnNumber: 21
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1678,
                                    columnNumber: 15
                                }, this),
                                scanResult.analyzers_used && scanResult.analyzers_used.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-4 pt-4 border-t border-slate-200 dark:border-slate-700",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-sm text-slate-500 dark:text-slate-400 mb-2",
                                            children: "사용된 분석기"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1691,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap gap-2",
                                            children: scanResult.analyzers_used.map((analyzer)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "px-2 py-1 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 text-xs rounded",
                                                    children: analyzer
                                                }, analyzer, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1694,
                                                    columnNumber: 23
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1692,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1690,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-4 pt-4 border-t border-slate-200 dark:border-slate-700",
                                    children: [
                                        scanResult.sbom_summary && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mb-3 rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-900 dark:border-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-100",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "font-medium",
                                                    children: "SBOM 생성 완료"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1706,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "mt-1 text-xs text-cyan-800 dark:text-cyan-200",
                                                    children: [
                                                        "생태계 ",
                                                        scanResult.sbom_summary.ecosystems.join(', ') || 'unknown',
                                                        " / 컴포넌트 ",
                                                        scanResult.sbom_summary.component_count,
                                                        "개 / 취약점 ",
                                                        scanResult.sbom_summary.vulnerability_count,
                                                        "개"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1707,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1705,
                                            columnNumber: 19
                                        }, this),
                                        scanResult.sbom_status === 'failed' && scanResult.sbom_error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200",
                                            children: [
                                                "SBOM 생성 실패: ",
                                                scanResult.sbom_error
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1714,
                                            columnNumber: 19
                                        }, this),
                                        scanResult.is_demo ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>{
                                                        const dataStr = JSON.stringify(scanResult, null, 2);
                                                        const blob = new Blob([
                                                            dataStr
                                                        ], {
                                                            type: 'application/json'
                                                        });
                                                        const url = URL.createObjectURL(blob);
                                                        const a = document.createElement('a');
                                                        a.href = url;
                                                        a.download = `scan-report-${scanResult.scan_id}.json`;
                                                        a.click();
                                                        URL.revokeObjectURL(url);
                                                    },
                                                    className: "flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                            className: "w-4 h-4",
                                                            fill: "none",
                                                            stroke: "currentColor",
                                                            viewBox: "0 0 24 24",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                strokeLinecap: "round",
                                                                strokeLinejoin: "round",
                                                                strokeWidth: 2,
                                                                d: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                lineNumber: 1736,
                                                                columnNumber: 25
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1735,
                                                            columnNumber: 23
                                                        }, this),
                                                        "JSON 다운로드"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1722,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "flex items-center text-xs text-slate-500 dark:text-slate-400",
                                                    children: "* 데모 모드에서는 JSON 다운로드만 지원됩니다"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1740,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1720,
                                            columnNumber: 19
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                scanResult.issues_count > 1000 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mb-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-sm text-amber-700 dark:text-amber-400",
                                                        children: [
                                                            "대용량 결과 (",
                                                            scanResult.issues_count.toLocaleString(),
                                                            "개) - 필터링된 리포트 사용을 권장합니다."
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1749,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1748,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex flex-wrap gap-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>void handleOpenReport(scanResult.scan_id),
                                                            className: "flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                                    className: "w-4 h-4",
                                                                    fill: "none",
                                                                    stroke: "currentColor",
                                                                    viewBox: "0 0 24 24",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                        strokeLinecap: "round",
                                                                        strokeLinejoin: "round",
                                                                        strokeWidth: 2,
                                                                        d: "M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                        lineNumber: 1763,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1762,
                                                                    columnNumber: 25
                                                                }, this),
                                                                "HTML 리포트"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1757,
                                                            columnNumber: 23
                                                        }, this),
                                                        scanResult.summary?.CRITICAL > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>void handleOpenReport(scanResult.scan_id, 'CRITICAL'),
                                                            className: "flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors",
                                                            children: [
                                                                "CRITICAL만 (",
                                                                scanResult.summary.CRITICAL.toLocaleString(),
                                                                ")"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1770,
                                                            columnNumber: 25
                                                        }, this),
                                                        scanResult.summary?.HIGH > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>void handleOpenReport(scanResult.scan_id, 'HIGH'),
                                                            className: "flex items-center gap-2 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors",
                                                            children: [
                                                                "HIGH만 (",
                                                                scanResult.summary.HIGH.toLocaleString(),
                                                                ")"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1781,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>void handleDownloadJsonReport(scanResult.scan_id),
                                                            className: "flex items-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                                    className: "w-4 h-4",
                                                                    fill: "none",
                                                                    stroke: "currentColor",
                                                                    viewBox: "0 0 24 24",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                        strokeLinecap: "round",
                                                                        strokeLinejoin: "round",
                                                                        strokeWidth: 2,
                                                                        d: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                        lineNumber: 1797,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1796,
                                                                    columnNumber: 25
                                                                }, this),
                                                                "JSON"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1791,
                                                            columnNumber: 23
                                                        }, this),
                                                        scanResult.sbom_id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                            href: `/sbom/${scanResult.sbom_id}`,
                                                            className: "flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                                    className: "w-4 h-4",
                                                                    fill: "none",
                                                                    stroke: "currentColor",
                                                                    viewBox: "0 0 24 24",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                        strokeLinecap: "round",
                                                                        strokeLinejoin: "round",
                                                                        strokeWidth: 2,
                                                                        d: "M3 5h18M3 12h18M3 19h18"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                        lineNumber: 1808,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1807,
                                                                    columnNumber: 27
                                                                }, this),
                                                                "SBOM 대시보드"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1803,
                                                            columnNumber: 25
                                                        }, this),
                                                        scanResult.sbom_id && scanResult.sbom_cyclonedx_json && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>void handleDownloadSbom(scanResult.sbom_id, scanResult.scan_id),
                                                            className: "flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                                    className: "w-4 h-4",
                                                                    fill: "none",
                                                                    stroke: "currentColor",
                                                                    viewBox: "0 0 24 24",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                        strokeLinecap: "round",
                                                                        strokeLinejoin: "round",
                                                                        strokeWidth: 2,
                                                                        d: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                        lineNumber: 1820,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1819,
                                                                    columnNumber: 27
                                                                }, this),
                                                                "CycloneDX SBOM"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1814,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1755,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1703,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1584,
                            columnNumber: 13
                        }, this),
                        scanResult.issues.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-6 border-b border-slate-200 dark:border-slate-700",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        className: "text-lg font-semibold text-slate-900 dark:text-white",
                                        children: [
                                            "발견된 취약점 (",
                                            scanResult.issues_count,
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1835,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1834,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "divide-y divide-slate-200 dark:divide-slate-700 max-h-[600px] overflow-y-auto",
                                    children: scanResult.issues.map((issue, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(IssueItem, {
                                            issue: issue
                                        }, buildIssueReactKey(issue, index), false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1841,
                                            columnNumber: 21
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1839,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1833,
                            columnNumber: 15
                        }, this),
                        scanResult.issues_count === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-8 text-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                    className: "w-16 h-16 mx-auto text-green-500 mb-4",
                                    fill: "none",
                                    stroke: "currentColor",
                                    viewBox: "0 0 24 24",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                        strokeLinecap: "round",
                                        strokeLinejoin: "round",
                                        strokeWidth: 2,
                                        d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1850,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1849,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-xl font-semibold text-green-700 dark:text-green-400",
                                    children: "취약점이 발견되지 않았습니다"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1852,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-green-600 dark:text-green-500 mt-2",
                                    children: "스캔한 코드에서 보안 문제가 감지되지 않았습니다."
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1855,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1848,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1582,
                    columnNumber: 11
                }, this),
                shouldShowHistorySection && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mt-8 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "text-lg font-semibold text-slate-900 dark:text-white",
                                            children: "최근 스캔 기록"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1868,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-1 text-xs text-slate-500 dark:text-slate-400",
                                            children: [
                                                "최근 스캔 결과는 서버에 저장되며",
                                                scanRetentionDays ? ` ${scanRetentionDays}일 동안 보관됩니다.` : ' 보관 기간 정책을 따릅니다.',
                                                " 항목별 삭제와 만료 기록 정리가 가능합니다."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1871,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1867,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "checkbox",
                                                    checked: groupHistoryByTarget,
                                                    onChange: (event)=>setGroupHistoryByTarget(event.target.checked),
                                                    className: "rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 dark:border-slate-600"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1877,
                                                    columnNumber: 19
                                                }, this),
                                                "대상별 그룹 보기"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1876,
                                            columnNumber: 17
                                        }, this),
                                        scanRetentionDays && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>void handleCleanupExpiredHistory(),
                                            className: "text-xs text-slate-400 hover:text-red-500",
                                            children: "만료 기록 정리"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1886,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1875,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1866,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid gap-3 border-b border-slate-200 p-4 dark:border-slate-700 md:grid-cols-5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs text-slate-500 dark:text-slate-400",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mb-1 block",
                                            children: "스캔 방식"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1898,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            value: historyScanModeFilter,
                                            onChange: (event)=>setHistoryScanModeFilter(event.target.value),
                                            className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "all",
                                                    children: "전체"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1904,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "path",
                                                    children: "경로 스캔"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1905,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "upload",
                                                    children: "파일 업로드"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1906,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "paste",
                                                    children: "코드 붙여넣기"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1907,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1899,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1897,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs text-slate-500 dark:text-slate-400",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mb-1 block",
                                            children: "분석 프로필"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1911,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            value: historyProfileFilter,
                                            onChange: (event)=>setHistoryProfileFilter(event.target.value),
                                            className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "all",
                                                    children: "전체"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1917,
                                                    columnNumber: 19
                                                }, this),
                                                SCAN_PROFILE_OPTIONS.map((option)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: option.value,
                                                        children: option.label
                                                    }, option.value, false, {
                                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                        lineNumber: 1919,
                                                        columnNumber: 21
                                                    }, this))
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1912,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1910,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs text-slate-500 dark:text-slate-400",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mb-1 block",
                                            children: "취약점 유무"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1926,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            value: historyIssueFilter,
                                            onChange: (event)=>setHistoryIssueFilter(event.target.value),
                                            className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "all",
                                                    children: "전체"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1932,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "with_issues",
                                                    children: "취약점 있음"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1933,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "clean_only",
                                                    children: "취약점 없음"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1934,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1927,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1925,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs text-slate-500 dark:text-slate-400",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mb-1 block",
                                            children: "정렬"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1938,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            value: historySort,
                                            onChange: (event)=>setHistorySort(event.target.value),
                                            className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "latest",
                                                    children: "최신순"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1944,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "issues_desc",
                                                    children: "취약점 많은 순"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1945,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "target_asc",
                                                    children: "대상 이름순"
                                                }, void 0, false, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1946,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1939,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1937,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs text-slate-500 dark:text-slate-400",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mb-1 block",
                                            children: "프로젝트/대상 검색"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1950,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "text",
                                            value: historyTargetQuery,
                                            onChange: (event)=>setHistoryTargetQuery(event.target.value),
                                            placeholder: "경로, 파일명, zip 이름",
                                            className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 1951,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1949,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1896,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "divide-y divide-slate-200 dark:divide-slate-700 max-h-64 overflow-y-auto",
                            children: [
                                scanHistory.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-6 text-sm text-slate-500 dark:text-slate-400",
                                    children: "현재 필터 조건에 맞는 최근 스캔 기록이 없습니다."
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 1962,
                                    columnNumber: 17
                                }, this),
                                scanHistory.length > 0 && groupHistoryByTarget && buildScanHistoryGroups(scanHistory).map((group)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "border-b border-slate-200 dark:border-slate-700 last:border-b-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "bg-slate-50 px-4 py-3 dark:bg-slate-900/40",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between gap-4",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-sm font-semibold text-slate-900 dark:text-white",
                                                                    children: group.label
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1971,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "mt-1 text-xs text-slate-500 dark:text-slate-400",
                                                                    children: [
                                                                        "최근 ",
                                                                        group.items.length,
                                                                        "회 스캔 · 누적 ",
                                                                        group.totalIssues,
                                                                        "개 취약점 · 최신 ",
                                                                        new Date(group.latestTimestamp).toLocaleString('ko-KR')
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1974,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1970,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    type: "button",
                                                                    onClick: ()=>{
                                                                        const latestItem = getLatestHistoryItem(group.items);
                                                                        if (latestItem) {
                                                                            void handleLoadSavedResult(latestItem.scan_id);
                                                                        }
                                                                    },
                                                                    disabled: getLatestHistoryItem(group.items)?.available === false,
                                                                    className: "rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700",
                                                                    children: "최신 결과 보기"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1979,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    type: "button",
                                                                    onClick: ()=>void handleDeleteHistoryGroup(group),
                                                                    className: "rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30",
                                                                    children: "그룹 전체 삭제"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                                    lineNumber: 1992,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                            lineNumber: 1978,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                    lineNumber: 1969,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 1968,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "divide-y divide-slate-200 dark:divide-slate-700",
                                                children: group.items.map((item)=>renderHistoryRow(item))
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2002,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, group.key, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 1967,
                                        columnNumber: 17
                                    }, this)),
                                scanHistory.length > 0 && !groupHistoryByTarget && scanHistory.map((item)=>renderHistoryRow(item))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 1960,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                    lineNumber: 1865,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/frontend/src/app/scan/page.tsx",
            lineNumber: 1140,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/frontend/src/app/scan/page.tsx",
        lineNumber: 1139,
        columnNumber: 5
    }, this);
}
function IssueItem({ issue }) {
    const [isExpanded, setIsExpanded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const hasSnippet = Boolean(issue.code_snippet && issue.code_snippet.trim());
    const fpAdvisory = issue.llm_fp_advisory;
    const formatIssueType = (rawType)=>{
        if (rawType === 'Argument Injection') {
            return 'Command Injection (Argument)';
        }
        return rawType.replace(/_/g, ' ');
    };
    const severityColors = {
        CRITICAL: 'bg-red-600 text-white',
        HIGH: 'bg-orange-500 text-white',
        MEDIUM: 'bg-yellow-500 text-black',
        LOW: 'bg-blue-500 text-white',
        INFO: 'bg-gray-500 text-white'
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-start justify-between cursor-pointer",
                onClick: ()=>setIsExpanded(!isExpanded),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `px-2 py-0.5 rounded text-xs font-medium ${severityColors[issue.severity]}`,
                                children: issue.severity
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2042,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "font-medium text-slate-900 dark:text-white",
                                        children: formatIssueType(issue.type)
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2046,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm text-slate-500 dark:text-slate-400 mt-1",
                                        children: issue.message
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2049,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-4 mt-2 text-xs text-slate-400",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    issue.file,
                                                    ":",
                                                    issue.line
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2053,
                                                columnNumber: 15
                                            }, this),
                                            issue.cwe && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                href: `https://cwe.mitre.org/data/definitions/${issue.cwe.replace('CWE-', '')}.html`,
                                                target: "_blank",
                                                rel: "noopener noreferrer",
                                                className: "text-cyan-500 hover:underline",
                                                children: issue.cwe
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2055,
                                                columnNumber: 17
                                            }, this),
                                            issue.analyzer && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "px-1.5 py-0.5 bg-slate-200 dark:bg-slate-600 rounded",
                                                children: issue.analyzer
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2062,
                                                columnNumber: 17
                                            }, this),
                                            fpAdvisory && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `px-1.5 py-0.5 rounded ${fpAdvisory.likely_fp ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'}`,
                                                children: fpAdvisory.likely_fp ? `AI FP ${Math.round((fpAdvisory.fp_probability ?? fpAdvisory.confidence ?? 0) * 100)}%` : 'AI FP 낮음'
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2067,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2052,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2045,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2041,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                        className: `w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`,
                        fill: "none",
                        stroke: "currentColor",
                        viewBox: "0 0 24 24",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            strokeLinecap: "round",
                            strokeLinejoin: "round",
                            strokeWidth: 2,
                            d: "M19 9l-7 7-7-7"
                        }, void 0, false, {
                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                            lineNumber: 2080,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2076,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2037,
                columnNumber: 7
            }, this),
            isExpanded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 ml-8",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid gap-2 text-xs text-slate-500 dark:text-slate-400 sm:grid-cols-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        children: [
                                            "규칙 ID: ",
                                            issue.rule_id || '없음'
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2088,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        children: [
                                            "신뢰도: ",
                                            Math.round((issue.confidence || 0) * 100),
                                            "%"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2089,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2087,
                                columnNumber: 13
                            }, this),
                            hasSnippet ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-3 mb-2 text-xs text-slate-500 dark:text-slate-400",
                                        children: "코드 스니펫"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2093,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                                        className: "overflow-x-auto rounded-lg bg-slate-900 p-3 text-sm text-green-400",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                            children: issue.code_snippet
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/src/app/scan/page.tsx",
                                            lineNumber: 2095,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2094,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-3 text-sm text-slate-500 dark:text-slate-400",
                                children: "표시된 코드 스니펫이 없습니다. 상세 메타데이터만 제공합니다."
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2099,
                                columnNumber: 15
                            }, this),
                            fpAdvisory && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 rounded-lg border border-cyan-100 bg-white p-3 text-sm dark:border-cyan-900/40 dark:bg-slate-900/70",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                                tone: fpAdvisory.likely_fp ? 'amber' : 'emerald',
                                                children: fpAdvisory.likely_fp ? 'AI 의견: FP 가능성' : 'AI 의견: FP 가능성 낮음'
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2106,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                                children: fpAdvisory.model
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2109,
                                                columnNumber: 19
                                            }, this),
                                            fpAdvisory.cached && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                                tone: "emerald",
                                                children: "캐시"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2110,
                                                columnNumber: 41
                                            }, this),
                                            fpAdvisory.advisory_source === 'static_template' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                                tone: "amber",
                                                children: "정적 안내"
                                            }, void 0, false, {
                                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                                lineNumber: 2112,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2105,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-2 text-slate-600 dark:text-slate-300",
                                        children: fpAdvisory.rationale_ko || '근거가 제공되지 않았습니다.'
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2115,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-2 text-xs text-slate-400",
                                        children: [
                                            "advisory-only · baseline: ",
                                            fpAdvisory.baseline_ref
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2118,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2104,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2086,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(LLMAdvisoryPanel, {
                        issue: issue,
                        vulnerabilityType: formatIssueType(issue.type)
                    }, void 0, false, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2124,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2085,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/frontend/src/app/scan/page.tsx",
        lineNumber: 2036,
        columnNumber: 5
    }, this);
}
function AdvisoryBadge({ children, tone = 'slate' }) {
    const classes = {
        cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
        amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
        emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
        slate: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `rounded px-2 py-0.5 text-xs font-medium ${classes[tone]}`,
        children: children
    }, void 0, false, {
        fileName: "[project]/frontend/src/app/scan/page.tsx",
        lineNumber: 2138,
        columnNumber: 10
    }, this);
}
function AdvisorySkeleton() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mt-3 space-y-2",
        "aria-label": "AI 응답 로딩",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-3 w-11/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700"
            }, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2144,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-3 w-10/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700"
            }, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2145,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-3 w-8/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700"
            }, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2146,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-3 w-9/12 animate-pulse rounded bg-slate-200 dark:bg-slate-700"
            }, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2147,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/frontend/src/app/scan/page.tsx",
        lineNumber: 2143,
        columnNumber: 5
    }, this);
}
function LLMAdvisoryPanel({ issue, vulnerabilityType }) {
    const [activeTask, setActiveTask] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [responses, setResponses] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [loadingTask, setLoadingTask] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [copiedTask, setCopiedTask] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [feedback, setFeedback] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const requestAdvisory = async (task, retryForKorean = true)=>{
        if (loadingTask && retryForKorean) return;
        setActiveTask(task);
        setLoadingTask(task);
        setError(null);
        try {
            const endpoint = task === 'fix' ? '/api/v1/llm/fix' : '/api/v1/llm/explain';
            const body = task === 'fix' ? {
                vulnerability_type: vulnerabilityType,
                cwe_id: issue.cwe || 'CWE-Unknown',
                code_snippet: issue.code_snippet || issue.message,
                language: issue.language || 'python',
                preserve_functionality: true
            } : {
                vulnerability_type: vulnerabilityType,
                cwe_id: issue.cwe || 'CWE-Unknown',
                severity: issue.severity,
                file_path: issue.file,
                line_number: issue.line,
                code_snippet: issue.code_snippet,
                language: issue.language || 'python',
                include_remediation: true
            };
            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });
            if (!response.ok) {
                throw new Error(await readResponseErrorMessage(response, 'AI 보조 응답을 가져오지 못했습니다.'));
            }
            const payload = await response.json();
            if (retryForKorean && payload.advisory_source === 'ai_generated' && payload.content && !hasKorean(payload.content)) {
                await requestAdvisory(task, false);
                return;
            }
            setResponses((prev)=>({
                    ...prev,
                    [task]: payload
                }));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'AI 보조 응답을 가져오지 못했습니다.');
        } finally{
            setLoadingTask(null);
        }
    };
    const currentResponse = activeTask ? responses[activeTask] : null;
    const handleCopy = async ()=>{
        if (!activeTask || !currentResponse?.content) return;
        try {
            await navigator.clipboard.writeText(currentResponse.content);
            setCopiedTask(activeTask);
            setTimeout(()=>setCopiedTask(null), 1500);
        } catch  {
            setError('클립보드 복사에 실패했습니다.');
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mt-3 rounded-lg border border-cyan-100 bg-white p-3 dark:border-cyan-900/40 dark:bg-slate-900/60",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center justify-between gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"], {
                                className: "h-4 w-4 text-cyan-500",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2223,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "AI 보조 분석"
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2224,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2222,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>void requestAdvisory('explain'),
                                disabled: loadingTask !== null,
                                className: "inline-flex items-center gap-1 rounded border border-cyan-200 px-2.5 py-1.5 text-xs font-medium text-cyan-700 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-cyan-800 dark:text-cyan-300 dark:hover:bg-cyan-950/40",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"], {
                                        className: "h-3.5 w-3.5",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2233,
                                        columnNumber: 13
                                    }, this),
                                    "AI 설명"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2227,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>void requestAdvisory('fix'),
                                disabled: loadingTask !== null,
                                className: "inline-flex items-center gap-1 rounded border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wand$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wand2$3e$__["Wand2"], {
                                        className: "h-3.5 w-3.5",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2242,
                                        columnNumber: 13
                                    }, this),
                                    "수정 제안"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2236,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2226,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2221,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "mt-2 text-xs text-slate-500 dark:text-slate-400",
                children: "AI 보조 내용은 참고용입니다. 정적 분석 결과가 1차 진단 기준이며 탐지 수와 심각도에는 반영되지 않습니다."
            }, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2248,
                columnNumber: 7
            }, this),
            loadingTask && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisorySkeleton, {}, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2252,
                columnNumber: 23
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-3 rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300",
                children: error
            }, void 0, false, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2255,
                columnNumber: 9
            }, this),
            currentResponse && !loadingTask && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-3 space-y-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: [
                            currentResponse.advisory_source === 'ai_generated' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                tone: "cyan",
                                children: "AI 응답"
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2264,
                                columnNumber: 15
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                tone: "amber",
                                children: "AI 응답 실패 - 정적 안내"
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2266,
                                columnNumber: 15
                            }, this),
                            currentResponse.cached && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                tone: "emerald",
                                children: "캐시"
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2268,
                                columnNumber: 40
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AdvisoryBadge, {
                                children: currentResponse.model
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2269,
                                columnNumber: 13
                            }, this),
                            typeof currentResponse.elapsed_ms === 'number' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs text-slate-400",
                                children: [
                                    Math.round(currentResponse.elapsed_ms),
                                    "ms"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2271,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2262,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "prose prose-sm max-w-none rounded bg-slate-50 p-3 text-sm text-slate-700 dark:prose-invert dark:bg-slate-950/50 dark:text-slate-200",
                        dangerouslySetInnerHTML: {
                            __html: renderLLMMarkdown(currentResponse.content)
                        }
                    }, void 0, false, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2275,
                        columnNumber: 11
                    }, this),
                    activeTask === 'fix' && currentResponse.advisory_source === 'ai_generated' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-amber-600 dark:text-amber-300",
                        children: "AI 생성 수정안입니다. 적용 전 기능 영향, 테스트 결과, 라이선스/정책 적합성을 검토하세요."
                    }, void 0, false, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2281,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>activeTask && void requestAdvisory(activeTask),
                                className: "inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__["RefreshCw"], {
                                        className: "h-3.5 w-3.5",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2292,
                                        columnNumber: 15
                                    }, this),
                                    "다시 생성"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2287,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>void handleCopy(),
                                className: "inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                        className: "h-3.5 w-3.5",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                                        lineNumber: 2300,
                                        columnNumber: 15
                                    }, this),
                                    copiedTask === activeTask ? '복사됨' : '복사'
                                ]
                            }, void 0, true, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2295,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>activeTask && setFeedback((prev)=>({
                                            ...prev,
                                            [activeTask]: 'up'
                                        })),
                                className: `inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${activeTask && feedback[activeTask] === 'up' ? 'border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'}`,
                                "aria-label": "AI 응답이 도움이 됨",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$thumbs$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ThumbsUp$3e$__["ThumbsUp"], {
                                    className: "h-3.5 w-3.5",
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 2309,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2303,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>activeTask && setFeedback((prev)=>({
                                            ...prev,
                                            [activeTask]: 'down'
                                        })),
                                className: `inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${activeTask && feedback[activeTask] === 'down' ? 'border-rose-300 text-rose-700 dark:text-rose-300' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'}`,
                                "aria-label": "AI 응답이 도움이 되지 않음",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$thumbs$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ThumbsDown$3e$__["ThumbsDown"], {
                                    className: "h-3.5 w-3.5",
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/src/app/scan/page.tsx",
                                    lineNumber: 2317,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/frontend/src/app/scan/page.tsx",
                                lineNumber: 2311,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/src/app/scan/page.tsx",
                        lineNumber: 2286,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/frontend/src/app/scan/page.tsx",
                lineNumber: 2261,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/frontend/src/app/scan/page.tsx",
        lineNumber: 2220,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=frontend_src_0um_vgi._.js.map