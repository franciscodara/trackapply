import React from 'react'
import { Users, Briefcase, Send, DollarSign } from 'lucide-react'
import type { AdminOverviewMetrics } from '../../hooks/useAdminDashboard'

interface AdminKpiGridProps {
  metrics: AdminOverviewMetrics | undefined
  isLoading: boolean
}

function formatBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export const AdminKpiGrid: React.FC<AdminKpiGridProps> = ({
  metrics,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 space-y-3 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 bg-slate-800 rounded" />
              <div className="h-7 w-7 bg-slate-800 rounded-lg" />
            </div>
            <div className="h-8 w-20 bg-slate-800 rounded" />
            <div className="h-3 w-36 bg-slate-800/80 rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (!metrics) return null

  const { linkedin, indeed, manual } = metrics.jobs_by_source
  const sourceTotal = linkedin + indeed + manual
  const linkedinPct = sourceTotal > 0 ? (linkedin / sourceTotal) * 100 : 0
  const indeedPct = sourceTotal > 0 ? (indeed / sourceTotal) * 100 : 0
  const manualPct = sourceTotal > 0 ? (manual / sourceTotal) * 100 : 0

  const appliedRate =
    metrics.total_applications > 0
      ? Math.round(
          (metrics.applied_applications / metrics.total_applications) * 100
        )
      : 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Usuários */}
      <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden group">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />
        <div className="flex items-center justify-between gap-2 relative z-10">
          <span className="text-xs font-medium text-slate-400">Usuários</span>
          <span className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/25">
            <Users className="w-3.5 h-3.5 text-indigo-400" />
          </span>
        </div>
        <div className="flex items-baseline gap-2.5 flex-wrap relative z-10">
          <span className="text-3xl font-bold text-white tabular-nums tracking-tight">
            {metrics.total_users}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 tabular-nums">
              +{metrics.new_users_7d} (7d)
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-white/[0.06] tabular-nums">
              +{metrics.new_users_30d} (30d)
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-400 relative z-10 tabular-nums">
          {metrics.active_users_7d}{' '}
          {metrics.active_users_7d === 1 ? 'ativo' : 'ativos'} nos últimos 7d ·{' '}
          {metrics.active_users_30d} em 30d
        </p>
      </div>

      {/* 2. Vagas Capturadas */}
      <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden group">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all pointer-events-none" />
        <div className="flex items-center justify-between gap-2 relative z-10">
          <span className="text-xs font-medium text-slate-400">
            Vagas Capturadas
          </span>
          <span className="p-1.5 rounded-lg bg-sky-500/10 border border-sky-500/25">
            <Briefcase className="w-3.5 h-3.5 text-sky-400" />
          </span>
        </div>
        <div className="flex items-baseline gap-2.5 flex-wrap relative z-10">
          <span className="text-3xl font-bold text-white tabular-nums tracking-tight">
            {metrics.total_jobs}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 tabular-nums">
            +{metrics.jobs_7d} (7d)
          </span>
        </div>
        <div className="space-y-1.5 relative z-10">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
            {sourceTotal > 0 ? (
              <>
                <div
                  className="bg-sky-400 h-full"
                  style={{ width: `${linkedinPct}%` }}
                  title={`LinkedIn: ${linkedin}`}
                />
                <div
                  className="bg-blue-500 h-full"
                  style={{ width: `${indeedPct}%` }}
                  title={`Indeed: ${indeed}`}
                />
                <div
                  className="bg-slate-400 h-full"
                  style={{ width: `${manualPct}%` }}
                  title={`Manual: ${manual}`}
                />
              </>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              LinkedIn: <strong className="text-slate-200">{linkedin}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              Indeed: <strong className="text-slate-200">{indeed}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              Manual: <strong className="text-slate-200">{manual}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 3. Candidaturas */}
      <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden group">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-all pointer-events-none" />
        <div className="flex items-center justify-between gap-2 relative z-10">
          <span className="text-xs font-medium text-slate-400">
            Candidaturas
          </span>
          <span className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/25">
            <Send className="w-3.5 h-3.5 text-violet-400" />
          </span>
        </div>
        <div className="flex items-baseline gap-2.5 flex-wrap relative z-10">
          <span className="text-3xl font-bold text-white tabular-nums tracking-tight">
            {metrics.total_applications}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20 tabular-nums">
            +{metrics.applications_7d} (7d)
          </span>
        </div>
        <p className="text-xs text-slate-400 relative z-10 tabular-nums">
          <strong className="text-slate-200">
            {metrics.applied_applications}
          </strong>{' '}
          efetivamente aplicadas ({appliedRate}%)
        </p>
      </div>

      {/* 4. Doações & Selos */}
      <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden group">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
        <div className="flex items-center justify-between gap-2 relative z-10">
          <span className="text-xs font-medium text-slate-400">
            Doações &amp; Selos
          </span>
          <span className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          </span>
        </div>
        <div className="flex items-baseline gap-2.5 flex-wrap relative z-10">
          <span className="text-3xl font-bold text-emerald-300 tabular-nums tracking-tight">
            {formatBRL(metrics.total_donated_cents)}
          </span>
        </div>
        <p className="text-xs text-slate-400 relative z-10 tabular-nums">
          <strong className="text-slate-200">{metrics.active_donors}</strong>{' '}
          {metrics.active_donors === 1 ? 'doador ativo' : 'doadores ativos'} ·{' '}
          {metrics.donations_count}{' '}
          {metrics.donations_count === 1 ? 'doação paga' : 'doações pagas'}
        </p>
      </div>
    </div>
  )
}
