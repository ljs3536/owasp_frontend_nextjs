'use client'

import { Suspense } from 'react'
import SettingsPageContent from '@/components/settings/SettingsPageContent'

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 pt-16 lg:pt-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-600 border-t-transparent" />
        </div>
      }
    >
      <SettingsPageContent />
    </Suspense>
  )
}
