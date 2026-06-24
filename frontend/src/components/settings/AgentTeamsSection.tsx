'use client'

import { type ReactNode, useEffect, useMemo, useState } from 'react'
import * as api from '@/lib/api'

type MessageState = { type: 'success' | 'error'; text: string } | null
type TeamRole = 'admin' | 'developer' | 'viewer'

const DEFAULT_TEAM_FORM = { name: '', description: '' }
const DEFAULT_MEMBER_FORM: { userId: string; role: TeamRole } = {
  userId: '',
  role: 'developer',
}

export default function AgentTeamsSection({ serverUrl }: { serverUrl: string }) {
  const [teams, setTeams] = useState<api.AgentTeamRecord[]>([])
  const [selectedTeamId, setSelectedTeamId] = useState<string>('')
  const [members, setMembers] = useState<api.AgentTeamMemberRecord[]>([])
  const [memberRoles, setMemberRoles] = useState<Record<string, TeamRole>>({})
  const [createTeamForm, setCreateTeamForm] = useState(DEFAULT_TEAM_FORM)
  const [teamForm, setTeamForm] = useState(DEFAULT_TEAM_FORM)
  const [memberForm, setMemberForm] = useState(DEFAULT_MEMBER_FORM)
  const [loading, setLoading] = useState(true)
  const [membersLoading, setMembersLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<MessageState>(null)

  const selectedTeam = useMemo(
    () => teams.find((item) => item.team_id === selectedTeamId) ?? null,
    [selectedTeamId, teams]
  )

  async function loadTeams(preferredTeamId?: string) {
    setLoading(true)
    try {
      const response = await api.listAgentTeams()
      setTeams(response.items)
      const nextTeamId =
        preferredTeamId && response.items.some((item) => item.team_id === preferredTeamId)
          ? preferredTeamId
          : response.items[0]?.team_id || ''
      setSelectedTeamId(nextTeamId)
      if (!nextTeamId) {
        setMembers([])
        setTeamForm(DEFAULT_TEAM_FORM)
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : '팀 목록을 불러오지 못했습니다.',
      })
    } finally {
      setLoading(false)
    }
  }

  async function loadMembers(teamId: string) {
    if (!teamId) {
      setMembers([])
      setMemberRoles({})
      return
    }
    setMembersLoading(true)
    try {
      const response = await api.listAgentTeamMembers(teamId)
      setMembers(response.items)
      setMemberRoles(
        Object.fromEntries(response.items.map((item) => [item.user_id, item.role as TeamRole]))
      )
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : '팀 멤버를 불러오지 못했습니다.',
      })
    } finally {
      setMembersLoading(false)
    }
  }

  useEffect(() => {
    void loadTeams()
  }, [])

  useEffect(() => {
    if (selectedTeamId && selectedTeam) {
      setTeamForm({
        name: selectedTeam.name,
        description: selectedTeam.description || '',
      })
      void loadMembers(selectedTeamId)
    } else {
      setMembers([])
      setMemberRoles({})
    }
  }, [selectedTeam, selectedTeamId])

  return (
    <div className="space-y-5">
      <SectionHeader
        title="팀 관리"
        description="스캔 결과를 팀 단위로 공유하고, 멤버별 접근 범위를 분리합니다."
      />
      <MessageBox message={message} />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-sm font-semibold text-slate-900">새 팀 만들기</h3>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">팀 이름</span>
            <input
              data-testid="team-create-name-input"
              value={createTeamForm.name}
              onChange={(event) =>
                setCreateTeamForm((prev) => ({ ...prev, name: event.target.value }))
              }
              placeholder="예: Platform Security"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">설명</span>
            <textarea
              data-testid="team-create-description-input"
              value={createTeamForm.description}
              onChange={(event) =>
                setCreateTeamForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows={3}
              placeholder="팀의 목적과 공유 범위를 적어 주세요."
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <div className="flex gap-3">
            <PrimaryButton
              type="button"
              testId="team-create-button"
              disabled={saving}
              onClick={async () => {
                if (!createTeamForm.name.trim()) {
                  setMessage({ type: 'error', text: '팀 이름을 입력해 주세요.' })
                  return
                }
                setSaving(true)
                setMessage(null)
                try {
                  const created = await api.createAgentTeam({
                    name: createTeamForm.name.trim(),
                    description: createTeamForm.description.trim() || null,
                  })
                  setCreateTeamForm(DEFAULT_TEAM_FORM)
                  await loadTeams(created.team_id)
                  setMessage({ type: 'success', text: '팀을 만들었습니다.' })
                } catch (error) {
                  setMessage({
                    type: 'error',
                    text:
                      error instanceof Error ? error.message : '팀 생성에 실패했습니다.',
                  })
                } finally {
                  setSaving(false)
                }
              }}
            >
              팀 생성
            </PrimaryButton>
            <button
              type="button"
              onClick={() => {
                setCreateTeamForm(DEFAULT_TEAM_FORM)
                setMessage(null)
              }}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-400"
            >
              초기화
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            {loading ? (
              <EmptyState>팀 목록을 불러오는 중입니다.</EmptyState>
            ) : teams.length === 0 ? (
              <EmptyState>아직 만든 팀이 없습니다.</EmptyState>
            ) : (
              <div className="divide-y divide-slate-200">
                {teams.map((team) => (
                  <button
                    key={team.team_id}
                    type="button"
                    data-testid={`team-row-${team.team_id}`}
                    onClick={() => setSelectedTeamId(team.team_id)}
                    className={`w-full px-4 py-3 text-left transition ${
                      selectedTeamId === team.team_id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{team.name}</span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${
                          selectedTeamId === team.team_id
                            ? 'bg-white/15 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {team.team_id}
                      </span>
                    </div>
                    {team.description && (
                      <p
                        className={`mt-1 text-xs ${
                          selectedTeamId === team.team_id
                            ? 'text-slate-200'
                            : 'text-slate-500'
                        }`}
                      >
                        {team.description}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">팀 상세</h3>
              <p className="mt-1 text-sm text-slate-500">
                선택한 팀에 연결된 에이전트 스캔과 같은 팀 멤버만 볼 수 있습니다.
              </p>
            </div>
            {selectedTeam && (
              <button
                type="button"
                data-testid="team-delete-button"
                onClick={async () => {
                  if (!selectedTeam) return
                  if (!window.confirm(`정말 ${selectedTeam.name} 팀을 삭제하시겠습니까?`)) return
                  setSaving(true)
                  setMessage(null)
                  try {
                    await api.deleteAgentTeam(selectedTeam.team_id)
                    await loadTeams()
                    setMessage({ type: 'success', text: '팀을 삭제했습니다.' })
                  } catch (error) {
                    setMessage({
                      type: 'error',
                      text:
                        error instanceof Error ? error.message : '팀 삭제에 실패했습니다.',
                    })
                  } finally {
                    setSaving(false)
                  }
                }}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
              >
                팀 삭제
              </button>
            )}
          </div>

          {!selectedTeam ? (
            <EmptyState>왼쪽에서 팀을 선택하거나 새 팀을 만들어 주세요.</EmptyState>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    팀 이름
                  </span>
                  <input
                    data-testid="team-edit-name-input"
                    value={teamForm.name}
                    onChange={(event) =>
                      setTeamForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">팀 ID</span>
                  <input
                    data-testid="team-id-input"
                    value={selectedTeam.team_id}
                    readOnly
                    className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">설명</span>
                <textarea
                  data-testid="team-edit-description-input"
                  value={teamForm.description}
                  onChange={(event) =>
                    setTeamForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                />
              </label>
              <PrimaryButton
                type="button"
                testId="team-save-button"
                disabled={saving}
                onClick={async () => {
                  if (!selectedTeam) return
                  setSaving(true)
                  setMessage(null)
                  try {
                    await api.updateAgentTeam(selectedTeam.team_id, {
                      name: teamForm.name.trim(),
                      description: teamForm.description.trim() || null,
                    })
                    await loadTeams(selectedTeam.team_id)
                    setMessage({ type: 'success', text: '팀 정보를 저장했습니다.' })
                  } catch (error) {
                    setMessage({
                      type: 'error',
                      text:
                        error instanceof Error
                          ? error.message
                          : '팀 저장에 실패했습니다.',
                    })
                  } finally {
                    setSaving(false)
                  }
                }}
              >
                팀 정보 저장
              </PrimaryButton>

              <div className="border-t border-slate-200 pt-5">
                <h4 className="text-sm font-semibold text-slate-900">팀 멤버</h4>
                <div className="mt-4 grid gap-4 md:grid-cols-[2fr_1fr_auto]">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">
                      사용자 ID
                    </span>
                    <input
                      data-testid="team-member-user-id-input"
                      value={memberForm.userId}
                      onChange={(event) =>
                        setMemberForm((prev) => ({ ...prev, userId: event.target.value }))
                      }
                      placeholder="예: user-123"
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">역할</span>
                    <select
                      data-testid="team-member-role-select"
                      value={memberForm.role}
                      onChange={(event) =>
                        setMemberForm((prev) => ({
                          ...prev,
                          role: event.target.value as TeamRole,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    >
                      <option value="admin">admin</option>
                      <option value="developer">developer</option>
                      <option value="viewer">viewer</option>
                    </select>
                  </label>
                  <div className="flex items-end">
                    <PrimaryButton
                      type="button"
                      testId="team-member-add-button"
                      onClick={async () => {
                        if (!selectedTeam || !memberForm.userId.trim()) {
                          setMessage({
                            type: 'error',
                            text: '추가할 사용자 ID를 입력해 주세요.',
                          })
                          return
                        }
                        setSaving(true)
                        setMessage(null)
                        try {
                          await api.upsertAgentTeamMember(
                            selectedTeam.team_id,
                            memberForm.userId.trim(),
                            {
                              role: memberForm.role,
                            }
                          )
                          setMemberForm(DEFAULT_MEMBER_FORM)
                          await loadMembers(selectedTeam.team_id)
                          setMessage({ type: 'success', text: '팀 멤버를 저장했습니다.' })
                        } catch (error) {
                          setMessage({
                            type: 'error',
                            text:
                              error instanceof Error
                                ? error.message
                                : '팀 멤버 저장에 실패했습니다.',
                          })
                        } finally {
                          setSaving(false)
                        }
                      }}
                    >
                      멤버 추가
                    </PrimaryButton>
                  </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                  {membersLoading ? (
                    <EmptyState>팀 멤버를 불러오는 중입니다.</EmptyState>
                  ) : members.length === 0 ? (
                    <EmptyState>등록된 팀 멤버가 없습니다.</EmptyState>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {members.map((member) => (
                        <div
                          key={`${member.team_id}-${member.user_id}`}
                          data-testid={`team-member-${member.user_id}`}
                          className="grid gap-3 px-4 py-4 md:grid-cols-[2fr_1fr_auto_auto] md:items-center"
                        >
                          <div>
                            <p className="font-medium text-slate-900">{member.user_id}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              참여 시각 {formatDate(member.joined_at)}
                            </p>
                          </div>
                          <select
                            data-testid={`team-member-role-select-${member.user_id}`}
                            value={memberRoles[member.user_id] || member.role}
                            onChange={(event) =>
                              setMemberRoles((prev) => ({
                                ...prev,
                                [member.user_id]: event.target.value as TeamRole,
                              }))
                            }
                            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                          >
                            <option value="admin">admin</option>
                            <option value="developer">developer</option>
                            <option value="viewer">viewer</option>
                          </select>
                          <button
                            type="button"
                            data-testid={`team-member-save-${member.user_id}`}
                            onClick={async () => {
                              if (!selectedTeam) return
                              setSaving(true)
                              setMessage(null)
                              try {
                                await api.upsertAgentTeamMember(
                                  selectedTeam.team_id,
                                  member.user_id,
                                  {
                                    role: memberRoles[member.user_id] || member.role,
                                  }
                                )
                                await loadMembers(selectedTeam.team_id)
                                setMessage({
                                  type: 'success',
                                  text: '멤버 역할을 저장했습니다.',
                                })
                              } catch (error) {
                                setMessage({
                                  type: 'error',
                                  text:
                                    error instanceof Error
                                      ? error.message
                                      : '역할 저장에 실패했습니다.',
                                })
                              } finally {
                                setSaving(false)
                              }
                            }}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-900"
                          >
                            역할 저장
                          </button>
                          <button
                            type="button"
                            data-testid={`team-member-remove-${member.user_id}`}
                            onClick={async () => {
                              if (!selectedTeam) return
                              setSaving(true)
                              setMessage(null)
                              try {
                                await api.removeAgentTeamMember(
                                  selectedTeam.team_id,
                                  member.user_id
                                )
                                await loadMembers(selectedTeam.team_id)
                                setMessage({
                                  type: 'success',
                                  text: '팀 멤버를 제거했습니다.',
                                })
                              } catch (error) {
                                setMessage({
                                  type: 'error',
                                  text:
                                    error instanceof Error
                                      ? error.message
                                      : '팀 멤버 제거에 실패했습니다.',
                                })
                              } finally {
                                setSaving(false)
                              }
                            }}
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                          >
                            제거
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <CodeBlock
                code={[
                  'python -m unified_analyzers.cli scan . \\',
                  '  --profile ci \\',
                  '  --upload-results \\',
                  `  --server-url ${serverUrl} \\`,
                  '  --api-key YOUR_AGENT_KEY \\',
                  '  --project-slug team/repo \\',
                  `  --team-id ${selectedTeam.team_id} \\`,
                  '  --source-kind gitlab_runner',
                ].join('\n')}
              />
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  )
}

function MessageBox({ message }: { message: MessageState }) {
  if (!message) return null
  const classes =
    message.type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-red-200 bg-red-50 text-red-700'
  return <div className={`rounded-xl border px-4 py-3 text-sm ${classes}`}>{message.text}</div>
}

function PrimaryButton({
  children,
  type = 'button',
  disabled = false,
  onClick,
  testId,
}: {
  children: ReactNode
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  testId?: string
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
    >
      {children}
    </button>
  )
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="px-4 py-8 text-sm text-slate-500">{children}</div>
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-6 text-cyan-200">
      <code>{code}</code>
    </pre>
  )
}

function formatDate(value?: string | null) {
  if (!value) return '없음'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString('ko-KR')
}
