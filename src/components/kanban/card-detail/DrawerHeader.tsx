import React, { useState, useRef, useEffect } from 'react'
import {
  X,
  Building2,
  MapPin,
  Trash2,
  Maximize2,
  Minimize2,
  ChevronDown,
  Check,
  Loader2,
  AlertTriangle,
} from 'lucide-react'
import type { Job, Stage } from '../../../types/database'
import { getIconForStage } from '../../../utils/stageUtils'

interface DrawerHeaderProps {
  job: Job
  stages: Stage[]
  currentStageId: string
  isMovingStage: boolean
  onStageChange: (toStageId: string) => void
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onDelete: () => Promise<void>
  isDeleting: boolean
  onClose: () => void
  resetKey: string
}

function getStageDotColor(stage: Stage): string {
  if (stage.is_terminal) {
    return stage.name.toLowerCase().includes('aprov')
      ? 'bg-emerald-400'
      : 'bg-rose-400'
  }
  if (/aplicad/i.test(stage.name)) return 'bg-indigo-400'
  return 'bg-slate-400'
}

function getStageTriggerTone(stage: Stage | undefined): string {
  if (!stage) {
    return 'bg-slate-900 border-slate-700/80 text-slate-200 hover:border-slate-600'
  }
  if (stage.is_terminal) {
    return stage.name.toLowerCase().includes('aprov')
      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 hover:border-emerald-500/50'
      : 'bg-rose-500/10 border-rose-500/30 text-rose-200 hover:border-rose-500/50'
  }
  if (/aplicad/i.test(stage.name)) {
    return 'bg-indigo-500/10 border-indigo-500/30 text-indigo-200 hover:border-indigo-500/50'
  }
  return 'bg-slate-900 border-slate-700/80 text-slate-200 hover:border-slate-600'
}

export const DrawerHeader: React.FC<DrawerHeaderProps> = ({
  job,
  stages,
  currentStageId,
  isMovingStage,
  onStageChange,
  isFullscreen,
  onToggleFullscreen,
  onDelete,
  isDeleting,
  onClose,
  resetKey,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [isStageMenuOpen, setIsStageMenuOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentStage = stages.find((st) => st.id === currentStageId)

  const sourceMeta =
    job.source === 'indeed'
      ? {
          label: 'Indeed',
          badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
        }
      : job.source === 'manual'
        ? {
            label: 'Manual',
            badgeClass: 'bg-slate-800/90 text-slate-300 border-slate-700/70',
          }
        : {
            label: 'LinkedIn',
            badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
          }

  useEffect(() => {
    setConfirmingDelete(false)
    setIsStageMenuOpen(false)
  }, [resetKey])

  useEffect(() => {
    if (!isStageMenuOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsStageMenuOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setIsStageMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [isStageMenuOpen])

  const handleSelectStage = (stageId: string) => {
    setIsStageMenuOpen(false)
    if (stageId !== currentStageId) {
      onStageChange(stageId)
    }
  }

  const stageDropdown = (
    <div className="flex items-center gap-2 shrink-0">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 lg:hidden">
        Status
      </span>

      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsStageMenuOpen((prev) => !prev)}
          disabled={isMovingStage}
          aria-haspopup="listbox"
          aria-expanded={isStageMenuOpen}
          className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${getStageTriggerTone(
            currentStage
          )}`}
        >
          {currentStage && (
            <>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${getStageDotColor(
                  currentStage
                )}`}
              />
              <span aria-hidden="true" className="text-xs leading-none">
                {getIconForStage(currentStage.name)}
              </span>
            </>
          )}
          <span className="max-w-[180px] truncate">
            {currentStage?.name || 'Selecionar etapa'}
          </span>
          {isMovingStage ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin opacity-80" />
          ) : (
            <ChevronDown
              className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
                isStageMenuOpen ? 'rotate-180' : ''
              }`}
            />
          )}
        </button>

        {isStageMenuOpen && (
          <div
            role="listbox"
            aria-label="Selecionar status no Kanban"
            className="absolute left-0 lg:left-auto lg:right-0 mt-1.5 min-w-[220px] max-h-64 overflow-y-auto rounded-xl bg-slate-900 border border-slate-700/90 shadow-2xl shadow-black/50 p-1.5 z-50"
          >
            {stages.map((st) => {
              const isSelected = st.id === currentStageId
              return (
                <button
                  key={st.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelectStage(st.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-500/20 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${getStageDotColor(
                        st
                      )}`}
                    />
                    <span aria-hidden="true" className="text-xs leading-none">
                      {getIconForStage(st.name)}
                    </span>
                    <span className="truncate">{st.name}</span>
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <header className="relative z-30 shrink-0 px-4 sm:px-6 py-3.5 border-b border-white/[0.08] bg-slate-900/75 backdrop-blur-md">
      {/* Top Row: Title + (Desktop Status) + Action Buttons */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2
            className="text-base sm:text-lg font-bold text-white leading-snug line-clamp-2"
            title={job.title}
          >
            {job.title}
          </h2>

          {/* Tight Subtitle Row */}
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1 font-medium text-slate-200 min-w-0">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-[260px]">
                {job.company_name}
              </span>
            </span>

            {job.location && (
              <span className="inline-flex items-center gap-1 text-slate-400 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="truncate max-w-[160px] sm:max-w-[220px]">
                  {job.location}
                </span>
              </span>
            )}

            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-[10px] font-semibold tracking-wide ${sourceMeta.badgeClass}`}
            >
              {sourceMeta.label}
            </span>
          </div>
        </div>

        {/* Right Actions: Status (desktop) + Icon Buttons */}
        <div className="shrink-0 flex items-center gap-1.5">
          <div className="hidden lg:flex mr-1">{stageDropdown}</div>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/[0.08] transition-colors cursor-pointer"
            title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setConfirmingDelete((prev) => !prev)}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors cursor-pointer ${
              confirmingDelete
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-slate-900/90 hover:bg-rose-500/15 text-slate-400 hover:text-rose-300 border-white/[0.08] hover:border-rose-500/30'
            }`}
            title="Excluir candidatura"
            aria-label="Excluir candidatura"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/[0.08] transition-colors cursor-pointer"
            title="Fechar detalhes (Esc)"
            aria-label="Fechar detalhes"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Delete Confirmation Strip */}
      {confirmingDelete && (
        <div className="mt-3 px-3 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-wrap items-center justify-between gap-2 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-medium text-rose-200">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Excluir esta candidatura? Esta ação não pode ser desfeita.</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={isDeleting}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onDelete}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Confirmar exclusão</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile/Tablet Status Row (hidden on lg+ where it sits inline in the header) */}
      <div className="mt-2.5 flex items-center lg:hidden">{stageDropdown}</div>
    </header>
  )
}
