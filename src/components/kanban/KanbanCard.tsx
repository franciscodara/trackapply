import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Building2,
  MapPin,
  Clock,
  ExternalLink,
  CalendarCheck,
} from 'lucide-react'
import type { ApplicationWithDetails } from '../../types/database'
import { useUIStore } from '../../store/useUIStore'
import { MatchScoreRing } from '../MatchScoreRing'

interface KanbanCardProps {
  application: ApplicationWithDetails
  /** When true, attaches id="kanban-first-card" for the onboarding tour spotlight */
  isFirstCard?: boolean
}

export const KanbanCard: React.FC<KanbanCardProps> = ({ application, isFirstCard }) => {
  const setSelectedApplicationId = useUIStore(
    (state) => state.setSelectedApplicationId
  )

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: application.id,
    data: {
      type: 'Application',
      application,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const { job, matchScore, jobSkills = [] } = application

  const jobExternalUrl = job.job_url || job.linkedin_url || job.apply_url
  const sourceMeta =
    job.source === 'indeed'
      ? {
          label: 'Indeed',
          tooltip: 'Abrir vaga no Indeed',
          className: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
        }
      : job.source === 'manual'
        ? {
            label: 'Manual',
            tooltip: 'Abrir link da vaga',
            className: 'bg-slate-800/80 text-slate-400 border-slate-700/70',
          }
        : {
            label: 'LinkedIn',
            tooltip: 'Abrir vaga no LinkedIn',
            className: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
          }

  // Time formatting helper
  const formatDateAgo = (dateStr: string) => {
    const diffDays = Math.floor(
      (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24)
    )
    if (diffDays === 0) return 'hoje'
    if (diffDays === 1) return 'ontem'
    return `há ${diffDays}d`
  }

  // Match score badge rendering
  const renderMatchBadge = () => {
    if (jobSkills.length === 0 || matchScore === null || matchScore === undefined) {
      return (
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/90 text-slate-400 border border-slate-700/80"
          title="A vaga ainda não tem skills cadastradas"
        >
          Sem skills marcadas
        </span>
      )
    }

    return (
      <MatchScoreRing score={matchScore} size="sm" />
    )
  }

  return (
    <div
      ref={setNodeRef}
      id={isFirstCard ? 'kanban-first-card' : undefined}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => setSelectedApplicationId(application.id)}
      className={`group relative rounded-2xl p-4 bg-slate-900/90 hover:bg-slate-850 border border-slate-800/90 hover:border-indigo-500/50 shadow-sm hover:shadow-xl transition-all cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-40 scale-95 border-indigo-500 shadow-2xl' : ''
      }`}
    >
      {/* Top Header with title and external link */}
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug">
          {job.title}
        </h4>
        {jobExternalUrl && (
          <a
            href={jobExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-slate-800 transition-colors flex-shrink-0"
            title={sourceMeta.tooltip}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Company Name + Source badge */}
      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-300 font-medium">
        <div className="flex items-center gap-1.5 min-w-0">
          <Building2 className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
          <span className="truncate">{job.company_name}</span>
        </div>
        <span
          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold border flex-shrink-0 ${sourceMeta.className}`}
        >
          {sourceMeta.label}
        </span>
      </div>

      {/* Location */}
      {job.location && (
        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
          <MapPin className="w-3.5 h-3.5 text-slate-500" />
          <span className="truncate">{job.location}</span>
        </div>
      )}

      {/* Footer info: match badge & dates */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
        {renderMatchBadge()}

        <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
          {application.applied_at ? (
            <span
              className="flex items-center gap-1 text-indigo-400"
              title={`Aplicada em ${new Date(application.applied_at).toLocaleDateString()}`}
            >
              <CalendarCheck className="w-3 h-3" />
              {formatDateAgo(application.applied_at)}
            </span>
          ) : (
            <span
              className="flex items-center gap-1"
              title={`Capturada em ${new Date(application.created_at).toLocaleDateString()}`}
            >
              <Clock className="w-3 h-3" />
              {formatDateAgo(application.created_at)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
