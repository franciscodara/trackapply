import React, { useState } from 'react'
import { X, Plus, ArrowUp, ArrowDown, Trash2, Edit3, Check } from 'lucide-react'
import { useUIStore } from '../../store/useUIStore'
import {
  useStages,
  useCreateStage,
  useUpdateStage,
  useDeleteStage,
  useReorderStages,
} from '../../hooks/useStages'
import type { Stage } from '../../types/database'

export const StageSettingsModal: React.FC = () => {
  const isStageSettingsOpen = useUIStore((state) => state.isStageSettingsOpen)
  const setIsStageSettingsOpen = useUIStore(
    (state) => state.setIsStageSettingsOpen
  )

  const { data: stages = [] } = useStages()
  const createStageMutation = useCreateStage()
  const updateStageMutation = useUpdateStage()
  const deleteStageMutation = useDeleteStage()
  const reorderMutation = useReorderStages()

  const [newStageName, setNewStageName] = useState('')
  const [newIsTerminal, setNewIsTerminal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  if (!isStageSettingsOpen) return null

  const handleAddStage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStageName.trim()) return
    const nextOrder =
      stages.length > 0 ? Math.max(...stages.map((s) => s.order)) + 1 : 1
    await createStageMutation.mutateAsync({
      name: newStageName.trim(),
      order: nextOrder,
      is_terminal: newIsTerminal,
    })
    setNewStageName('')
    setNewIsTerminal(false)
  }

  const handleRenameStage = async (stage: Stage) => {
    if (!editingName.trim() || editingName === stage.name) {
      setEditingId(null)
      return
    }
    await updateStageMutation.mutateAsync({
      id: stage.id,
      name: editingName.trim(),
    })
    setEditingId(null)
  }

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= stages.length) return

    const current = stages[index]
    const neighbor = stages[targetIndex]

    await reorderMutation.mutateAsync([
      { id: current.id, order: neighbor.order },
      { id: neighbor.id, order: current.order },
    ])
  }

  const handleDeleteStage = async (stage: Stage) => {
    if (
      window.confirm(
        `Tem certeza que deseja remover a coluna "${stage.name}"? Certifique-se de que não haja candidaturas nela.`
      )
    ) {
      await deleteStageMutation.mutateAsync(stage.id)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4">
      <div className="w-full max-w-lg rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">
              Personalizar Colunas do Kanban
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Adicione, renomeie, reordene ou remova etapas do seu funil.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsStageSettingsOpen(false)}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stages List */}
        <div className="p-6 overflow-y-auto space-y-2.5 flex-1">
          {stages.map((stage, idx) => (
            <div
              key={stage.id}
              className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2 flex-1">
                {editingId === stage.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="w-full px-3 py-1 rounded-xl bg-slate-950 border border-indigo-500 text-sm text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameStage(stage)}
                      className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-slate-200">
                      {stage.name}
                    </span>
                    {stage.is_terminal && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold bg-slate-800 text-slate-400">
                        Terminal
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-1">
                {editingId !== stage.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(stage.id)
                      setEditingName(stage.name)
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    title="Renomear"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveOrder(idx, 'up')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                  title="Mover para cima"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={idx === stages.length - 1}
                  onClick={() => handleMoveOrder(idx, 'down')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                  title="Mover para baixo"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteStage(stage)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                  title="Remover etapa"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Stage Form */}
        <form
          onSubmit={handleAddStage}
          className="p-6 border-t border-slate-800 bg-slate-900/40 space-y-3"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder="Nome da nova coluna (ex.: Proposta)"
              className="flex-1 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!newStageName.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Adicionar
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={newIsTerminal}
              onChange={(e) => setNewIsTerminal(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
            />
            Coluna de encerramento do funil (Ex.: Aprovado / Recusada)
          </label>
        </form>
      </div>
    </div>
  )
}
