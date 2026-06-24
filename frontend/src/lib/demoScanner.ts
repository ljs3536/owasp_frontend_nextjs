/**
 * Demo Scanner - Client-side vulnerability detection for demonstration
 * This runs entirely in the browser without a backend
 */

export interface DemoIssue {
  id: string
  type: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
  confidence: number
  file: string
  line: number
  column: number
  message: string
  rule_id: string
  cwe: string
  owasp: string
  code_snippet: string
  analyzer: string
}

export interface DemoScanResult {
  scan_id: string
  status: string
  timestamp: string
  duration_ms: number
  files_scanned: number
  issues_count: number
  issues: DemoIssue[]
  summary: Record<string, number>
  analyzers_used: string[]
  target: string
  is_demo: boolean
}

interface VulnerabilityPattern {
  pattern: RegExp
  type: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
  message: string
  cwe: string
  owasp: string
  analyzer: string
  languages: string[]
}

// Vulnerability patterns for demo detection
const VULNERABILITY_PATTERNS: VulnerabilityPattern[] = [
  // SQL Injection
  {
    pattern: /execute\s*\(\s*["'`].*%s.*["'`]\s*%|execute\s*\(\s*f["']|\.format\s*\(.*\)|query\s*\(\s*["'`].*\+|cursor\.execute\s*\([^,]+\+/gi,
    type: 'SQL_INJECTION',
    severity: 'CRITICAL',
    message: 'Potential SQL Injection vulnerability detected. User input appears to be directly concatenated into SQL query.',
    cwe: 'CWE-89',
    owasp: 'A03:2021',
    analyzer: 'sqli_analyzer',
    languages: ['python', 'javascript', 'java', 'php']
  },
  {
    pattern: /SELECT\s+.*\s+FROM\s+.*\s+WHERE\s+.*['"]\s*\+|SELECT.*FROM.*\$\{|SELECT.*FROM.*\$_/gi,
    type: 'SQL_INJECTION',
    severity: 'CRITICAL',
    message: 'SQL query with string concatenation detected. Use parameterized queries instead.',
    cwe: 'CWE-89',
    owasp: 'A03:2021',
    analyzer: 'sqli_analyzer',
    languages: ['python', 'javascript', 'java', 'php']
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
    languages: ['javascript', 'typescript']
  },
  {
    pattern: /\{\{\s*.*\s*\|\s*safe\s*\}\}|mark_safe\s*\(|Markup\s*\(/gi,
    type: 'XSS',
    severity: 'HIGH',
    message: 'Using safe/raw HTML output without proper sanitization.',
    cwe: 'CWE-79',
    owasp: 'A03:2021',
    analyzer: 'xss_analyzer',
    languages: ['python', 'javascript']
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
    languages: ['python', 'javascript', 'java', 'php']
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
    languages: ['python', 'javascript', 'java', 'php']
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
    languages: ['python', 'javascript', 'java', 'go', 'php']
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
    languages: ['python', 'php', 'java']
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
    languages: ['python', 'javascript', 'java', 'php', 'go']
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
    languages: ['python', 'javascript', 'php', 'java']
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
    languages: ['python', 'javascript', 'java']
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
    languages: ['python', 'php', 'javascript']
  },
]

function generateId(): string {
  return 'demo_' + Math.random().toString(36).substring(2, 15)
}

export function scanCode(code: string, language: string, filename: string): DemoScanResult {
  const startTime = Date.now()
  const issues: DemoIssue[] = []
  const lines = code.split('\n')
  const analyzersUsed = new Set<string>()

  // Scan each line
  lines.forEach((line, lineIndex) => {
    VULNERABILITY_PATTERNS.forEach(vuln => {
      // Check if pattern applies to this language
      if (!vuln.languages.includes(language)) return

      const matches = line.match(vuln.pattern)
      if (matches) {
        analyzersUsed.add(vuln.analyzer)
        issues.push({
          id: generateId(),
          type: vuln.type,
          severity: vuln.severity,
          confidence: 0.85 + Math.random() * 0.1, // 85-95% confidence
          file: filename,
          line: lineIndex + 1,
          column: line.indexOf(matches[0]) + 1,
          message: vuln.message,
          rule_id: `DEMO-${vuln.type}`,
          cwe: vuln.cwe,
          owasp: vuln.owasp,
          code_snippet: getCodeSnippet(lines, lineIndex),
          analyzer: vuln.analyzer,
        })
      }
    })
  })

  const duration = Date.now() - startTime

  // Calculate summary
  const summary: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
    INFO: 0,
  }
  issues.forEach(issue => {
    summary[issue.severity]++
  })

  return {
    scan_id: generateId(),
    status: 'completed',
    timestamp: new Date().toISOString(),
    duration_ms: duration + Math.random() * 100, // Add some realistic variation
    files_scanned: 1,
    issues_count: issues.length,
    issues,
    summary,
    analyzers_used: Array.from(analyzersUsed),
    target: filename,
    is_demo: true,
  }
}

function getCodeSnippet(lines: string[], lineIndex: number): string {
  const start = Math.max(0, lineIndex - 2)
  const end = Math.min(lines.length, lineIndex + 3)
  const snippetLines: string[] = []

  for (let i = start; i < end; i++) {
    const marker = i === lineIndex ? '>>> ' : '    '
    snippetLines.push(`${marker}${i + 1}: ${lines[i]}`)
  }

  return snippetLines.join('\n')
}

// Sample vulnerable code for demonstration
export const SAMPLE_VULNERABLE_CODE: Record<string, string> = {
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
`,
}
