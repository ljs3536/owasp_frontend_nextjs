'use client'

import { useMemo } from 'react'

type SnippetLine = {
  raw: string
  lineNumber: number | null
  code: string
  highlighted: boolean
}

function parseSnippet(snippet: string): SnippetLine[] {
  return snippet.split(/\r?\n/).map((raw) => {
    const match = raw.match(/^(>>> | {4})(\d+):\s?(.*)$/)
    if (!match) {
      return { raw, lineNumber: null, code: raw, highlighted: false }
    }

    const marker = match[1]
    const lineNumber = Number(match[2])
    const code = match[3] ?? ''
    return { raw, lineNumber: Number.isFinite(lineNumber) ? lineNumber : null, code, highlighted: marker.startsWith('>>>') }
  })
}

export default function CodeSnippetViewer({ snippet }: { snippet: string }) {
  const lines = useMemo(() => parseSnippet(snippet), [snippet])

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 overflow-hidden">
      <div className="max-h-80 overflow-auto">
        <pre className="m-0 p-3 text-sm leading-6 text-slate-100 font-mono">
          {lines.map((line, idx) => (
            <div
              key={idx}
              className={`flex gap-3 px-2 -mx-2 rounded ${
                line.highlighted ? 'bg-slate-800 ring-1 ring-slate-700' : ''
              }`}
            >
              <span className="w-10 text-right text-slate-500 select-none">
                {line.lineNumber ?? ''}
              </span>
              <span className="flex-1 whitespace-pre">{line.code}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  )
}

