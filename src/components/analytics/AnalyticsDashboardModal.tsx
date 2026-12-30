import React, { useEffect, useMemo } from 'react'
import {
  X,
  BarChart3,
  PieChart as PieChartIcon,
  Clock,
  Activity,
  Target,
  Layers,
  Send,
  MessageSquare,
  Sparkles,
} from 'lucide-react'
import { useUIStore } from '../../store/useUIStore'
import { useApplications } from '../../hooks/useApplications'
import { useStages } from '../../hooks/useStages'
import { computeAnalyticsSummary } from '../../utils/analyticsMetrics'

import { FunnelChart } from './charts/FunnelChart'
import { StaleJobsWidget } from './charts/StaleJobsWidget'
import { ActivityChart } from './charts/ActivityChart'
import { MatchScoreDistribution } from './charts/MatchScoreDistribution'

export const AnalyticsDashboardModal: React.FC = () => {
  const { isAnalyticsOpen, setIsAnalyticsOpen } = useUIStore()
  const { data: applications = [], isLoading: appsLoading } = useApplications()
  const { data: stages = [], isLoading: stagesLoading } = useStages()

  const handleClose = () => setIsAnalyticsOpen(false)

  useEffect(() => {
    if (!isAnalyticsOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAnalyticsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isAnalyticsOpen, setIsAnalyticsOpen])

  const summary = useMemo(
    () => computeAnalyticsSummary(applications, stages),
    [applications, stages]
  )

  if (!isAnalyticsOpen) return null

  const matchTone =
    summary.averageMatchScore === null
      ? {
          icon: 'text-slate-400',
          value: 'text-slate-400',
          glow: 'bg-slate-500/10 group-hover:bg-slate-500/20',
          badge: 'bg-slate-800/80 border-white/[0.08]',
        }
      : summary.averageMatchScore >= 80
        ? {
            icon: 'text-emerald-400',
            value: 'text-emerald-300',
            glow: 'bg-emerald-500/10 group-hover:bg-emerald-500/20',
            badge: 'bg-emerald-500/10 border-emerald-500/25',
          }
        : summary.averageMatchScore >= 50
          ? {
              icon: 'text-amber-400',
              value: 'text-amber-300',
              glow: 'bg-amber-500/10 group-hover:bg-amber-500/20',
              badge: 'bg-amber-500/10 border-amber-500/25',
            }
          : {
              icon: 'text-rose-400',
              value: 'text-rose-300',
              glow: 'bg-rose-500/10 group-hover:bg-rose-500/20',
              badge: 'bg-rose-500/10 border-rose-500/25',
            }

  const isLoading = appsLoading || stagesLoading

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-0 sm:p-4 lg:p-6"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Dashboard de Analytics"
        className="w-full h-dvh sm:h-auto sm:max-h-[92dvh] max-w-6xl bg-slate-950 border-0 sm:border sm:border-white/[0.1] rounded-none sm:rounded-2xl shadow-2xl shadow-black/60 flex flex-col overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 shrink-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-indigo-500/15 rounded-xl border border-indigo-500/25 shrink-0">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate">
                Dashboard de Analytics
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 truncate">
                Resumo de desempenho do seu funil e candidaturas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar dashboard de analytics"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Vagas Ativas no Funil */}
            <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col gap-2 relative overflow-hidden group">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
              <div className="flex items-center justify-between gap-2 relative z-10">
                <span className="text-xs font-medium text-slate-400">
                  Vagas Ativas no Funil
                </span>
                <span className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                </span>
              </div>
              <span className="text-3xl font-bold text-white tabular-nums tracking-tight relative z-10">
                {isLoading ? '—' : summary.activeInFunnel}
              </span>
              <p className="text-xs text-slate-400 relative z-10 tabular-nums">
                {isLoading
                  ? 'Carregando...'
                  : summary.preApplicationCount > 0
                    ? `${summary.preApplicationCount} em triagem · ${summary.totalSaved} no board`
                    : `${summary.totalSaved} no board no total`}
              </p>
            </div>

            {/* 2. Candidaturas Aplicadas */}
            <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col gap-2 relative overflow-hidden group">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />
              <div className="flex items-center justify-between gap-2 relative z-10">
                <span className="text-xs font-medium text-slate-400">
                  Candidaturas Aplicadas
                </span>
                <span className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/25">
                  <Send className="w-3.5 h-3.5 text-indigo-400" />
                </span>
              </div>
              <span className="text-3xl font-bold text-white tabular-nums tracking-tight relative z-10">
                {isLoading ? '—' : summary.appliedCount}
              </span>
              <p className="text-xs text-slate-400 relative z-10 tabular-nums">
                {isLoading
                  ? 'Carregando...'
                  : summary.appliedRate !== null
                    ? `${summary.appliedRate}% das vagas salvas`
                    : 'Nenhuma vaga salva ainda'}
              </p>
            </div>

            {/* 3. Em Entrevista */}
            <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col gap-2 relative overflow-hidden group">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-all pointer-events-none" />
              <div className="flex items-center justify-between gap-2 relative z-10">
                <span className="text-xs font-medium text-slate-400">
                  Em Entrevista
                </span>
                <span className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/25">
                  <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                </span>
              </div>
              <span className="text-3xl font-bold text-white tabular-nums tracking-tight relative z-10">
                {isLoading ? '—' : summary.inInterviewCount}
              </span>
              <p className="text-xs text-slate-400 relative z-10 tabular-nums">
                {isLoading
                  ? 'Carregando...'
                  : summary.interviewConversionRate !== null
                    ? `Taxa de avanço: ${summary.interviewConversionRate}% das aplicadas`
                    : 'Sem aplicações enviadas'}
              </p>
            </div>

            {/* 4. Match Médio */}
            <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col gap-2 relative overflow-hidden group">
              <div
                className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl transition-all pointer-events-none ${matchTone.glow}`}
              />
              <div className="flex items-center justify-between gap-2 relative z-10">
                <span className="text-xs font-medium text-slate-400">
                  Match Médio
                </span>
                <span className={`p-1.5 rounded-lg border ${matchTone.badge}`}>
                  <Sparkles className={`w-3.5 h-3.5 ${matchTone.icon}`} />
                </span>
              </div>
              <span
                className={`text-3xl font-bold tabular-nums tracking-tight relative z-10 ${matchTone.value}`}
              >
                {isLoading
                  ? '—'
                  : summary.averageMatchScore !== null
                    ? `${summary.averageMatchScore}%`
                    : '—'}
              </span>
              <p className="text-xs text-slate-400 relative z-10 tabular-nums">
                {isLoading
                  ? 'Carregando...'
                  : summary.scoredJobsCount > 0
                    ? `Média em ${summary.scoredJobsCount} ${summary.scoredJobsCount === 1 ? 'vaga' : 'vagas'}`
                    : 'Adicione skills no perfil'}
              </p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Funnel Chart - Spans 1 column */}
            <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <PieChartIcon className="w-4 h-4 text-indigo-400" />
                    Funil do Kanban
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Distribuição por etapa
                  </p>
                </div>
              </div>
              <div className="flex-1 flex items-center justify-center">
                {isLoading ? (
                  <div className="text-slate-500 text-sm py-12">
                    Carregando...
                  </div>
                ) : (
                  <FunnelChart applications={applications} stages={stages} />
                )}
              </div>
            </div>

            {/* Activity Chart - Spans 2 columns */}
            <div className="lg:col-span-2 bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-400" />
                  Atividade Recente (Últimos 30 dias)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Vagas salvas vs. candidaturas efetivamente aplicadas (horário local)
                </p>
              </div>
              <div className="flex-1">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full min-h-[250px] text-slate-500 text-sm">
                    Carregando...
                  </div>
                ) : (
                  <ActivityChart applications={applications} stages={stages} />
                )}
              </div>
            </div>

            {/* Match Score Distribution - Spans 2 columns */}
            <div className="lg:col-span-2 bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  Distribuição de Match Score
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Faixas contínuas de compatibilidade com suas skills
                </p>
              </div>
              <div className="flex-1">
                {appsLoading ? (
                  <div className="flex items-center justify-center h-full min-h-[250px] text-slate-500 text-sm">
                    Carregando...
                  </div>
                ) : (
                  <MatchScoreDistribution applications={applications} />
                )}
              </div>
            </div>

            {/* Stale Jobs - Spans 1 column */}
            <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Vagas Ativas Estagnadas
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Atenção (&gt;= 14 dias) e Crítico (&gt;= 30 dias), excluindo etapas finais.
                </p>
              </div>
              <div className="flex-1 overflow-hidden">
                {isLoading ? (
                  <div className="text-slate-500 text-sm text-center mt-8">
                    Carregando...
                  </div>
                ) : (
                  <StaleJobsWidget
                    applications={applications}
                    stages={stages}
                    onCloseDashboard={handleClose}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
