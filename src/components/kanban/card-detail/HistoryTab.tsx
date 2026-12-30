import React from 'react'
import { History, ArrowRight } from 'lucide-react'
import type { StageHistoryWithDetails } from '../../../hooks/useStageHistory'
import type { Stage } from '../../../types/database'

interface HistoryTabProps {
  history: StageHistoryWithDetails[]
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr)
  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin < 1) return 'agora mesmo'
  if (diffMin < 60) return `há ${diffMin} min`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `há ${diffHours} h`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays === 1) return 'ontem'
  if (diffDays < 30) return `há ${diffDays} dias`
  return date.toLocaleDateString('pt-BR')
}

function getStagePillClass(stage: Stage | null | undefined): string {
  if (!stage) {
    return 'bg-slate-800/80 text-slate-300 border-slate-700/80'
  }
  if (stage.is_terminal) {
    return stage.name.toLowerCase().includes('aprov')
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
  }
  if (/aplicad/i.test(stage.name)) {
    return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
  }
  return 'bg-slate-800/80 text-slate-200 border-slate-700/80'
}

export const HistoryTab: React.FC<HistoryTabProps> = ({ history }) => {
  return (
    <div className="space-y-4">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Linha do Tempo de Movimentações
      </h4>

      {history.length === 0 ? (
        <div className="py-10 px-6 rounded-2xl bg-slate-900/30 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/[0.06] flex items-center justify-center mb-3">
            <History className="w-5 h-5 text-slate-500" />
          </div>
          <p className="text-sm font-medium text-slate-300">
            Nenhuma movimentação registrada
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            As mudanças de coluna desta candidatura aparecerão aqui em ordem
            cronológica.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 border-l border-slate-800 space-y-5 my-2 ml-1.5">
          {history.map((h) => {
            const fullDate = new Date(h.changed_at).toLocaleString('pt-BR')

            return (
              <div key={h.id} className="relative">
                {/* Timeline node */}
                <span className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-slate-950" />

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="font-semibold text-slate-300" title={fullDate}>
                    {formatRelativeDate(h.changed_at)}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-500">{fullDate}</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300">
                  {h.fromStage ? (
                    <>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border ${getStagePillClass(
                          h.fromStage
                        )}`}
                      >
                        {h.fromStage.name}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border ${getStagePillClass(
                          h.toStage
                        )}`}
                      >
                        {h.toStage?.name || 'Etapa'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-400">Entrou em</span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border ${getStagePillClass(
                          h.toStage
                        )}`}
                      >
                        {h.toStage?.name || 'Etapa inicial'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
