import React, { useState, useMemo, useEffect } from 'react'
import {
  Copy,
  Check,
  FileText,
  Edit2,
  RotateCcw,
  Loader2,
  AlertCircle,
  Info,
} from 'lucide-react'
import { formatJobDescription } from '../../../lib/descriptionFormatter'

interface DescriptionTabProps {
  descriptionRaw: string | null | undefined
  descriptionOverride: string | null | undefined
  onSaveDescription: (value: string | null) => Promise<void>
  isSavingDescription: boolean
  resetKey: string
}

export const DescriptionTab: React.FC<DescriptionTabProps> = ({
  descriptionRaw,
  descriptionOverride,
  onSaveDescription,
  isSavingDescription,
  resetKey,
}) => {
  const [copied, setCopied] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isRestoring, setIsRestoring] = useState(false)

  const formattedOriginal = useMemo(
    () => formatJobDescription(descriptionRaw),
    [descriptionRaw]
  )

  const isCustomized =
    typeof descriptionOverride === 'string' &&
    descriptionOverride.trim().length > 0

  const displayedDescription = isCustomized
    ? descriptionOverride
    : formattedOriginal

  // Reset edit state when switching between applications
  useEffect(() => {
    setIsEditing(false)
    setDraft('')
    setErrorMsg(null)
    setIsRestoring(false)
  }, [resetKey])

  // Intercept Escape in capture phase while editing so it cancels editing instead of closing the modal
  useEffect(() => {
    if (!isEditing) return

    const handleCaptureKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setIsEditing(false)
        setErrorMsg(null)
      }
    }

    window.addEventListener('keydown', handleCaptureKeyDown, true)
    return () => {
      window.removeEventListener('keydown', handleCaptureKeyDown, true)
    }
  }, [isEditing])

  const handleCopy = async () => {
    if (!displayedDescription) return
    try {
      await navigator.clipboard.writeText(displayedDescription)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable — fail silently
    }
  }

  const handleStartEdit = () => {
    setDraft(displayedDescription)
    setErrorMsg(null)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setErrorMsg(null)
  }

  const handleSave = async () => {
    setErrorMsg(null)
    const trimmed = draft.trim()
    const nextValue = trimmed.length > 0 ? draft : null

    try {
      await onSaveDescription(nextValue)
      setIsEditing(false)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a descrição. Verifique sua conexão e tente novamente.'
      setErrorMsg(message)
    }
  }

  const handleRestoreOriginal = async () => {
    setErrorMsg(null)
    setIsRestoring(true)
    try {
      await onSaveDescription(null)
      setIsEditing(false)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível restaurar a descrição original.'
      setErrorMsg(message)
    } finally {
      setIsRestoring(false)
    }
  }

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    }
  }

  return (
    <div className="space-y-3">
      {/* Section Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Descrição Completa da Vaga
          </h4>
          {isCustomized && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              Editada
            </span>
          )}
        </div>

        {!isEditing && (
          <div className="flex flex-wrap items-center gap-1.5">
            {isCustomized && (
              <button
                type="button"
                onClick={handleRestoreOriginal}
                disabled={isSavingDescription || isRestoring}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                title="Voltar para a descrição original capturada"
              >
                {isRestoring ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>Restaurar original</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Editar descrição pessoal desta candidatura"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Editar</span>
            </button>

            {displayedDescription && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Inline error feedback (read mode, e.g. restore failed) */}
      {!isEditing && errorMsg && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Edit Mode */}
      {isEditing ? (
        <div className="rounded-2xl bg-slate-900/70 border border-indigo-500/40 p-4 space-y-3">
          <textarea
            autoFocus
            rows={14}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder="Cole ou edite a descrição desta vaga..."
            className="w-full min-h-[300px] sm:min-h-[420px] px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 leading-7 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-y"
          />

          <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-200/90 leading-relaxed">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <span>
              Esta edição altera apenas a exibição desta candidatura. A extração
              de skills e o cálculo de match continuam usando a descrição
              original.
            </span>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {isCustomized && (
                <button
                  type="button"
                  onClick={handleRestoreOriginal}
                  disabled={isSavingDescription || isRestoring}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isRestoring ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" />
                  )}
                  <span>Restaurar original</span>
                </button>
              )}
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Ctrl+Enter para salvar · Esc para cancelar
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSavingDescription || isRestoring}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSavingDescription || isRestoring}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSavingDescription && !isRestoring && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>Salvar descrição</span>
              </button>
            </div>
          </div>
        </div>
      ) : displayedDescription ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/50 border border-white/[0.06] text-sm text-slate-200/90 whitespace-pre-wrap leading-7 break-words">
          {displayedDescription}
        </div>
      ) : (
        <div className="py-12 px-6 rounded-2xl bg-slate-900/30 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/[0.06] flex items-center justify-center mb-3">
            <FileText className="w-5 h-5 text-slate-500" />
          </div>
          <p className="text-sm font-medium text-slate-300">
            Descrição não disponível
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Esta vaga não possui texto de descrição capturado. Você pode
            adicionar uma descrição pessoal ou usar o link externo ao lado.
          </p>
          <button
            type="button"
            onClick={handleStartEdit}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Adicionar descrição
          </button>
        </div>
      )}
    </div>
  )
}
