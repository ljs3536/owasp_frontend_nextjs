'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useMemo, useState } from 'react'
import * as api from '@/lib/api'

function InvitePageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialToken = searchParams.get('token') || ''

  const [invitationToken, setInvitationToken] = useState(initialToken)
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  const tokenFromQuery = useMemo(() => Boolean(initialToken), [initialToken])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)

    if (!invitationToken.trim()) {
      setMessage({ type: 'error', text: '초대 토큰을 입력하세요.' })
      return
    }

    if (!name.trim()) {
      setMessage({ type: 'error', text: '이름을 입력하세요.' })
      return
    }

    if (password.length < 8) {
      setMessage({ type: 'error', text: '비밀번호는 8자 이상이어야 합니다.' })
      return
    }

    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: '비밀번호 확인이 일치하지 않습니다.' })
      return
    }

    setSubmitting(true)
    try {
      await api.acceptInvitation({
        invitation_token: invitationToken.trim(),
        name: name.trim(),
        company: company.trim() || undefined,
        password,
      })
      setMessage({ type: 'success', text: '초대 수락이 완료되었습니다. 대시보드로 이동합니다.' })
      router.push('/onboarding?from=invite')
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '초대 수락에 실패했습니다.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-16 lg:pt-20 px-4 pb-12 text-slate-100">
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <div className="mb-8">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-400">
            Invite Acceptance
          </p>
          <h1 className="mt-3 text-3xl font-semibold">조직 초대 수락</h1>
          <p className="mt-2 text-sm text-slate-400">
            관리자가 발급한 초대 토큰으로 같은 테넌트에 안전하게 합류합니다.
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'border-emerald-300/40 bg-emerald-500/10 text-emerald-200'
                : 'border-red-300/40 bg-red-500/10 text-red-200'
            }`}
            data-testid="invite-message"
          >
            {message.text}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-200">초대 토큰</span>
            <textarea
              data-testid="invite-token-input"
              value={invitationToken}
              onChange={(event) => setInvitationToken(event.target.value)}
              rows={3}
              readOnly={tokenFromQuery}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            />
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-200">이름</span>
              <input
                data-testid="invite-name-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-200">회사(선택)</span>
              <input
                data-testid="invite-company-input"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              />
            </label>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-200">비밀번호</span>
              <input
                data-testid="invite-password-input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-200">비밀번호 확인</span>
              <input
                data-testid="invite-confirm-password-input"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              />
            </label>
          </div>

          <button
            type="submit"
            data-testid="invite-submit-button"
            disabled={submitting}
            className="w-full rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {submitting ? '수락 중...' : '초대 수락'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          <Link href="/" className="text-cyan-300 hover:text-cyan-200">
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function InvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 pt-16 lg:pt-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
        </div>
      }
    >
      <InvitePageContent />
    </Suspense>
  )
}
