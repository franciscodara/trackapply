import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Layers, CheckCircle2, XCircle, Sparkles, Plus } from 'lucide-react'
import type { Stage, ApplicationWithDetails } from '../../types/database'
import { KanbanCard } from './KanbanCard'
import { getIconForStage } from '../../utils/stageUtils'
import { useUIStore } from '../../store/useUIStore'

interface KanbanColumnProps {
  stage: Stage
  applications: ApplicationWithDetails[]
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  stage,
  applications,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
    data: {
      type: 'Stage',
      stage,
    },
  })

  const openAddManualJob = useUIStore((state) => state.openAddManualJob)

  // Helpful empty state guidance depending on stage
  const renderEmptyState = () => {
    const stageName = stage.name.toLowerCase()
    let icon = <Layers className="w-8 h-8 text-slate-600 mb-2" />
    let title = 'Nenhuma candidatura nesta etapa'
    let description =
      'Arraste cards de outras colunas ou adicione novas vagas.'

    if (stageName.includes('vaga') || stage.order === 1) {
      icon = <Sparkles className="w-8 h-8 text-indigo-400 mb-2" />
      title = 'Nenhuma vaga capturada'
      description =
        'Use a extensão do TrackApply no LinkedIn ou Indeed para capturar vagas com 1 clique.'
    } else if (stageName.includes('aplicad')) {
      description =
        'Arraste para cá as vagas nas quais você já enviou candidatura para registrar a data automaticamente.'
    } else if (stage.is_terminal && stageName.includes('aprov')) {
      icon = <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
      title = 'Sua próxima vitória'
      description = 'Suas propostas e aprovações aparecerão aqui!'
    } else if (stage.is_terminal && stageName.includes('recus')) {
      icon = <XCircle className="w-8 h-8 text-rose-500 mb-2" />
      title = 'Nenhuma recusada'
      description = 'O aprendizado contínuo leva à vaga certa.'
    }

    return (
      <div className="h-44 rounded-2xl border-2 border-dashed border-slate-800/80 bg-slate-900/30 flex flex-col items-center justify-center p-4 text-center">
        {icon}
        <p className="text-xs font-semibold text-slate-300">{title}</p>
        <p className="text-[11px] text-slate-500 mt-1 max-w-[190px]">
          {description}
        </p>
      </div>
    )
  }

  // Column header badge styling
  let badgeColor = 'bg-slate-800 text-slate-300 border-slate-700'
  if (stage.is_terminal) {
    if (stage.name.toLowerCase().includes('aprov')) {
      badgeColor = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    } else {
      badgeColor = 'bg-rose-500/15 text-rose-300 border-rose-500/30'
    }
  } else if (/aplicad/i.test(stage.name)) {
    badgeColor = 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
  }

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-80 flex flex-col rounded-3xl bg-slate-950/60 border border-slate-800/80 max-h-[calc(100vh-10rem)] transition-all ${
        isOver
          ? 'border-indigo-500/60 bg-indigo-950/10 shadow-lg shadow-indigo-500/5'
          : ''
      }`}
    >
      {/* Column Header */}
      <div className="p-4 pb-3 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-1.5">
            <span className="text-base">{getIconForStage(stage.name)}</span>
            {stage.name}
          </h3>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold border ${badgeColor}`}
          >
            {applications.length}
          </span>
        </div>

        {/* Botão adicionar vaga manual */}
        <button
          type="button"
          id={`add-manual-job-${stage.id}`}
          onClick={() => openAddManualJob(stage.id)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-slate-800/80 transition-colors"
          title={`Adicionar vaga manualmente em "${stage.name}"`}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Cards List Container */}
      <div className="p-3 flex-1 overflow-y-auto space-y-3">
        <SortableContext
          items={applications.map((a) => a.id)}
          strategy={verticalListSortingStrategy}
        >
          {applications.length === 0 ? (
            renderEmptyState()
          ) : (
            applications.map((app, idx) => (
              <KanbanCard key={app.id} application={app} isFirstCard={idx === 0} />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  )
}
