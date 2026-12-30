import React, { useMemo } from 'react'
import { AlertCircle, Clock, AlertTriangle } from 'lucide-react'
import type { ApplicationWithDetails, Stage } from '../../../types/database'
import { useUIStore } from '../../../store/useUIStore'

interface StaleJobsWidgetProps {
  applications: ApplicationWithDetails[]
  stages: Stage[]
  onCloseDashboard?: () => void
}

export const StaleJobsWidget: React.FC<StaleJobsWidgetProps> = ({
  applications,
  stages,
  onCloseDashboard,
}) => {
  const setSelectedApplicationId = useUIStore(
    (state) => state.setSelectedApplicationId
  )

  const staleJobs = useMemo(() => {
    const now = Date.now()
    const msInDay = 24 * 60 * 60 * 1000
    const stagesById = new Map(stages.map((s) => [s.id, s]))

    return applications
      .map((app) => {
        const stage = stagesById.get(app.stage_id)
        if (!stage || stage.is_terminal) {
          return null
        }

        const lastActivityDate = new Date(
          app.updated_at || app.created_at
        ).getTime()
        const daysStale = Math.floor((now - lastActivityDate) / msInDay)

        let status: 'ok' | 'warning' | 'critical' = 'ok'
        if (daysStale >= 30) {
          status = 'critical'
        } else if (daysStale >= 14) {
          status = 'warning'
        }

        if (status === 'ok') return null

        return {
          ...app,
          stageName: stage.name,
          daysStale,
          status,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.daysStale - a.daysStale)
  }, [applications, stages])

  const handleOpenJob = (id: string) => {
    setSelectedApplicationId(id)
    if (onCloseDashboard) {
      onCloseDashboard()
    }
  }

  if (staleJobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[180px] text-slate-500 py-6 gap-2 text-center">
        <Clock className="w-8 h-8 text-slate-600" />
        <p className="text-sm text-slate-400">Nenhuma vaga ativa estagnada.</p>
        <p className="text-xs text-slate-500">
          Bom trabalho mantendo seu kanban atualizado!
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full max-h-[280px] overflow-y-auto pr-1 space-y-2.5">
      {staleJobs.map((app) => (
        <button
          key={app.id}
          type="button"
          onClick={() => handleOpenJob(app.id)}
          className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer hover:brightness-110 ${
            app.status === 'critical'
              ? 'bg-rose-500/10 border-rose-500/25 hover:border-rose-500/45'
              : 'bg-amber-500/10 border-amber-500/25 hover:border-amber-500/45'
          }`}
        >
          <div className="mt-0.5 shrink-0">
            {app.status === 'critical' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white truncate">
              {app.job.title}
            </h4>
            <p className="text-xs text-slate-400 truncate">
              {app.job.company_name}
            </p>
            <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800/80 text-slate-300 border border-white/[0.08]">
              {app.stageName}
            </span>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full tabular-nums ${
                app.status === 'critical'
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {app.daysStale} dias
            </span>
          </div>
        </button>
      ))}
    </div>
  )
}
