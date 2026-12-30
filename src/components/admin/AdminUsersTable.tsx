import React, { useEffect, useRef, useState } from 'react'
import {
  Search,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Copy,
  Check,
  Mail,
  ChevronLeft,
  ChevronRight,
  Users,
  Loader2,
} from 'lucide-react'
import {
  useAdminUsers,
  type AdminSortDir,
  type AdminUserFilter,
  type AdminUserSortField,
} from '../../hooks/useAdminDashboard'
import { DonorBadge } from '../common/DonorBadge'

interface AdminUsersTableProps {
  filterCounts?: Record<AdminUserFilter, number>
  totalUsers?: number
  onRpcError?: (error: Error | null) => void
}

const PAGE_SIZE_OPTIONS = [20, 50, 100] as const

function getInitials(name: string | null, email: string | null): string {
  const source = (name?.trim() || email?.trim() || 'U').toUpperCase()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`
  }
  return source.slice(0, 2)
}

function formatDateBR(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function formatRelativeTime(iso: string | null): string {
  if (!iso) return 'Nunca acessou'
  const diffMs = Date.now() - new Date(iso).getTime()
  if (diffMs < 0) return 'Agora'

  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'Agora mesmo'
  if (minutes < 60) return `há ${minutes} min`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `há ${hours}h`

  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days} ${days === 1 ? 'dia' : 'dias'}`

  const months = Math.floor(days / 30)
  if (months < 12) return `há ${months} ${months === 1 ? 'mês' : 'meses'}`

  const years = Math.floor(months / 12)
  return `há ${years} ${years === 1 ? 'ano' : 'anos'}`
}

function formatBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export const AdminUsersTable: React.FC<AdminUsersTableProps> = ({
  filterCounts,
  totalUsers,
  onRpcError,
}) => {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filter, setFilter] = useState<AdminUserFilter>('all')
  const [sortField, setSortField] = useState<AdminUserSortField>('created_at')
  const [sortDir, setSortDir] = useState<AdminSortDir>('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(20)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  // Debounce search input (300ms) before querying Supabase
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Reset pagination whenever server-side query parameters change
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filter, sortField, sortDir, pageSize])

  const { data, isLoading, isFetching, isPlaceholderData, error } =
    useAdminUsers({
      search: debouncedSearch,
      filter,
      sortBy: sortField,
      sortDir,
      page,
      pageSize,
    })

  useEffect(() => {
    onRpcError?.(error ? (error as Error) : null)
  }, [error, onRpcError])

  const rows = data?.rows ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const safePage = Math.min(page, totalPages)
  const startIdx = totalCount > 0 ? (safePage - 1) * pageSize + 1 : 0
  const endIdx =
    totalCount > 0 ? Math.min(safePage * pageSize, totalCount) : 0

  const handleSort = (field: AdminUserSortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'name' ? 'asc' : 'desc')
    }
  }

  const handleCopyEmail = async (userId: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      setCopiedId(userId)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((current) => (current === userId ? null : current))
      }, 2000)
    } catch {
      // Clipboard API indisponível no navegador
    }
  }

  const renderSortIcon = (field: AdminUserSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-indigo-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-indigo-400" />
    )
  }

  const filterPills: Array<{
    id: AdminUserFilter
    label: string
    count?: number
  }> = [
    { id: 'all', label: 'Todos', count: filterCounts?.all },
    {
      id: 'donors',
      label: 'Com selo / Doadores',
      count: filterCounts?.donors,
    },
    { id: 'with_apps', label: 'Com vagas', count: filterCounts?.with_apps },
    { id: 'active_7d', label: 'Ativos 7d', count: filterCounts?.active_7d },
    {
      id: 'inactive_30d',
      label: 'Inativos >30d / Nunca',
      count: filterCounts?.inactive_30d,
    },
    { id: 'admins', label: 'Admins', count: filterCounts?.admins },
  ]

  const isTransitioning = isFetching && !isLoading
  const showTotalBase =
    typeof totalUsers === 'number' &&
    totalUsers > 0 &&
    (debouncedSearch.length > 0 || filter !== 'all')

  return (
    <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-white/[0.08] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por nome ou e-mail..."
              className="w-full pl-9 pr-9 py-2 bg-slate-950/70 border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setDebouncedSearch('')
                }}
                aria-label="Limpar busca"
                className="p-1 text-slate-500 hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums shrink-0">
            {isTransitioning && (
              <Loader2
                className="w-3.5 h-3.5 text-indigo-400 animate-spin"
                aria-label="Carregando"
              />
            )}
            <span>
              <strong className="text-slate-200">{totalCount}</strong>{' '}
              {totalCount === 1 ? 'resultado' : 'resultados'}
              {showTotalBase && (
                <>
                  {' '}
                  de <strong className="text-slate-200">{totalUsers}</strong>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          {filterPills.map((pill) => {
            const active = filter === pill.id
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35'
                    : 'bg-slate-950/40 text-slate-400 border-white/[0.06] hover:text-slate-200 hover:border-white/[0.12]'
                }`}
              >
                <span>{pill.label}</span>
                {pill.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                      active
                        ? 'bg-indigo-500/25 text-indigo-200'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {pill.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 bg-slate-800/50 rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="p-12 text-center">
          <Users className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-300 text-sm font-medium">
            {error
              ? 'Erro ao consultar usuários.'
              : 'Nenhum usuário encontrado'}
          </p>
          <p className="text-slate-500 text-xs mt-1">
            {error
              ? 'Verifique se a migration atualizada foi aplicada no Supabase.'
              : 'Tente ajustar os filtros ou o termo de busca.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-white/[0.08] bg-slate-950/40 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  >
                    Usuário {renderSortIcon('name')}
                  </button>
                </th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSort('created_at')}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      Cadastro {renderSortIcon('created_at')}
                    </button>
                    <span className="text-slate-600">/</span>
                    <button
                      type="button"
                      onClick={() => handleSort('last_sign_in_at')}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      Último acesso {renderSortIcon('last_sign_in_at')}
                    </button>
                  </div>
                </th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSort('total_applications')}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      Vagas {renderSortIcon('total_applications')}
                    </button>
                    <span className="text-slate-600">/</span>
                    <button
                      type="button"
                      onClick={() => handleSort('applied_applications')}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      Aplicadas {renderSortIcon('applied_applications')}
                    </button>
                  </div>
                </th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('total_donated_cents')}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  >
                    Selos &amp; Doações {renderSortIcon('total_donated_cents')}
                  </button>
                </th>
                <th className="py-3 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-white/[0.06] text-sm transition-opacity ${
                isPlaceholderData && isFetching ? 'opacity-70' : 'opacity-100'
              }`}
            >
              {rows.map((user) => {
                const applyPct =
                  user.total_applications > 0
                    ? Math.round(
                        (user.applied_applications / user.total_applications) *
                          100
                      )
                    : 0
                const isCopied = copiedId === user.user_id

                return (
                  <tr
                    key={user.user_id}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    {/* Usuário */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
                          {getInitials(user.full_name, user.email)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white truncate max-w-[200px]">
                              {user.full_name?.trim() || 'Sem nome'}
                            </span>
                            {user.is_admin && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                                Admin
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 truncate max-w-[240px]">
                            {user.email || 'E-mail indisponível'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Cadastro / Último acesso */}
                    <td className="py-3.5 px-4 tabular-nums">
                      <div className="text-slate-200 text-xs font-medium">
                        {formatDateBR(user.created_at)}
                      </div>
                      <div
                        className={`text-xs mt-0.5 ${
                          user.last_sign_in_at
                            ? 'text-slate-400'
                            : 'text-slate-600'
                        }`}
                        title={
                          user.last_sign_in_at
                            ? new Date(user.last_sign_in_at).toLocaleString(
                                'pt-BR'
                              )
                            : 'Usuário ainda não realizou login'
                        }
                      >
                        {formatRelativeTime(user.last_sign_in_at)}
                      </div>
                    </td>

                    {/* Vagas / Aplicadas */}
                    <td className="py-3.5 px-4 tabular-nums">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-200 font-medium">
                          {user.total_applications}{' '}
                          {user.total_applications === 1 ? 'vaga' : 'vagas'}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-indigo-300 font-medium">
                          {user.applied_applications}{' '}
                          {user.applied_applications === 1
                            ? 'aplicada'
                            : 'aplicadas'}
                        </span>
                      </div>
                      {user.total_applications > 0 && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="h-1.5 w-24 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full"
                              style={{ width: `${applyPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {applyPct}%
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Selos & Doações */}
                    <td className="py-3.5 px-4">
                      {user.active_badges.length === 0 &&
                      user.total_donated_cents === 0 ? (
                        <span className="text-xs text-slate-600">—</span>
                      ) : (
                        <div className="flex flex-col items-start gap-1.5">
                          {user.active_badges.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              {user.active_badges.map((badge) => (
                                <DonorBadge
                                  key={badge}
                                  type={badge}
                                  className="!px-2 !py-0.5 !text-[10px]"
                                />
                              ))}
                            </div>
                          )}
                          {user.total_donated_cents > 0 && (
                            <span className="text-xs font-medium text-emerald-400 tabular-nums">
                              {formatBRL(user.total_donated_cents)}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Ações */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        {user.email ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyEmail(user.user_id, user.email!)
                              }
                              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                isCopied
                                  ? 'text-emerald-400 bg-emerald-500/10'
                                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                              }`}
                              title={
                                isCopied
                                  ? 'E-mail copiado!'
                                  : `Copiar ${user.email}`
                              }
                              aria-label={`Copiar e-mail de ${user.full_name || user.email}`}
                            >
                              {isCopied ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <a
                              href={`mailto:${user.email}?subject=TrackApply`}
                              className="p-2 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
                              title={`Enviar e-mail para ${user.email}`}
                              aria-label={`Enviar e-mail para ${user.email}`}
                            >
                              <Mail className="w-4 h-4" />
                            </a>
                          </>
                        ) : (
                          <span className="text-xs text-slate-600">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Server-side Pagination Footer */}
      {totalCount > 0 && (
        <div className="px-5 py-3.5 border-t border-white/[0.08] bg-slate-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 tabular-nums">
            <span>
              Mostrando{' '}
              <strong className="text-slate-200">
                {startIdx}–{endIdx}
              </strong>{' '}
              de <strong className="text-slate-200">{totalCount}</strong>{' '}
              {totalCount === 1 ? 'usuário' : 'usuários'}
            </span>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-slate-500">Por página:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="bg-slate-900 border border-white/[0.08] rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/60 cursor-pointer"
              >
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="text-xs text-slate-400 tabular-nums">
              Página <strong className="text-slate-200">{safePage}</strong> de{' '}
              <strong className="text-slate-200">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-slate-900 text-xs font-medium text-slate-300 hover:text-white hover:border-white/[0.16] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Anterior
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages || isFetching}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-slate-900 text-xs font-medium text-slate-300 hover:text-white hover:border-white/[0.16] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                Próxima
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
