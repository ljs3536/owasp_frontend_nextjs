'use client'

import dynamic from 'next/dynamic'

// Dynamically import Monaco Editor to avoid SSR issues
const Editor = dynamic(
  () => import('@monaco-editor/react'),
  { ssr: false, loading: () => <EditorPlaceholder /> }
)

function EditorPlaceholder() {
  return (
    <div className="h-[500px] bg-slate-900 flex items-center justify-center">
      <div className="text-slate-500">Loading editor...</div>
    </div>
  )
}

interface CodeScannerProps {
  code: string
  onChange: (value: string) => void
}

export default function CodeScanner({ code, onChange }: CodeScannerProps) {
  return (
    <Editor
      height="500px"
      defaultLanguage="python"
      theme="vs-dark"
      value={code}
      onChange={(value) => onChange(value || '')}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        padding: { top: 16 },
        automaticLayout: true,
      }}
    />
  )
}
