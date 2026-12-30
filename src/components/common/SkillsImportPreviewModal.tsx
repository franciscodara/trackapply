import React, { useState, useEffect } from 'react'
import { X, CheckCircle2, AlertCircle, Sparkles, Loader2 } from 'lucide-react'

interface SkillsImportPreviewModalProps {
  /** Título do modal */
  title: string
  /** Subtítulo / fonte de onde as skills vieram */
  source: string
  /** Lista de skills detectadas */
  skills: string[]
  /** Loading enquanto processa */
  isLoading?: boolean
  /** Mensagem de erro, se houver */
  error?: string | null
  /** Callback ao confirmar (recebe skills selecionadas) */
  onConfirm: (selectedSkills: string[]) => Promise<void>
  /** Callback ao cancelar/fechar */
  onClose: () => void
}

export const SkillsImportPreviewModal: React.FC<
  SkillsImportPreviewModalProps
> = ({ title, source, skills, isLoading, error, onConfirm, onClose }) => {
  const [selected, setSelected] = useState<Set<string>>(new Set(skills))
  const [isSaving, setIsSaving] = useState(false)

  // O modal monta durante o loading (skills=[]) e recebe as skills de forma assíncrona.
  // useState não reinicializa quando a prop muda — este useEffect corrige o race condition.
  useEffect(() => {
    if (skills.length > 0) {
      setSelected(new Set(skills))
    }
  }, [skills])

  const toggleSkill = (skill: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(skill)) {
        next.delete(skill)
      } else {
        next.add(skill)
      }
      return next
    })
  }

  const handleSelectAll = () => setSelected(new Set(skills))
  const handleDeselectAll = () => setSelected(new Set())

  const handleConfirm = async () => {
    if (selected.size === 0) return
    setIsSaving(true)
    try {
      await onConfirm(Array.from(selected))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <h3 className="text-base font-bold text-white">{title}</h3>
            </div>
            <p className="text-xs text-slate-400">{source}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
              <span className="text-sm">Analisando e detectando skills...</span>
            </div>
          ) : error ? (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-rose-300">
                  Erro ao processar
                </p>
                <p className="text-xs text-rose-400 mt-0.5">{error}</p>
              </div>
            </div>
          ) : skills.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-500">
              <AlertCircle className="w-8 h-8" />
              <p className="text-sm text-center">
                Nenhuma tecnologia foi detectada.
                <br />
                Tente colar o texto manualmente.
              </p>
            </div>
          ) : (
            <>
              {/* Stats + controles */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-300">
                  <span className="font-bold text-white">{skills.length}</span>{' '}
                  skills detectadas —{' '}
                  <span className="text-indigo-400 font-semibold">
                    {selected.size} selecionadas
                  </span>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-xs text-slate-400 hover:text-white underline underline-offset-2"
                  >
                    Todas
                  </button>
                  <span className="text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={handleDeselectAll}
                    className="text-xs text-slate-400 hover:text-white underline underline-offset-2"
                  >
                    Nenhuma
                  </button>
                </div>
              </div>

              {/* Skills grid */}
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => {
                  const isChecked = selected.has(skill)
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 shadow-sm shadow-indigo-500/10'
                          : 'bg-slate-800/60 text-slate-500 border-slate-700/60 line-through'
                      }`}
                    >
                      {isChecked && (
                        <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                      )}
                      {skill}
                    </button>
                  )
                })}
              </div>

              <p className="text-xs text-slate-500">
                Clique em uma skill para (des)selecionar antes de salvar.
                Skills já presentes no seu perfil serão ignoradas.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        {!isLoading && !error && skills.length > 0 && (
          <div className="flex items-center justify-end gap-3 p-4 border-t border-slate-800 bg-slate-950/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSaving || selected.size === 0}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Adicionar {selected.size} skill
                  {selected.size !== 1 ? 's' : ''} ao perfil
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
