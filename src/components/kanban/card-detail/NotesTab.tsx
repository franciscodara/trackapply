import React from 'react'
import { Edit2, Trash2, FileText, Send, Loader2 } from 'lucide-react'
import type { ApplicationNote } from '../../../types/database'

interface NotesTabProps {
  notes: ApplicationNote[]
  newNote: string
  onNewNoteChange: (value: string) => void
  onAddNote: () => void
  isSavingNotes: boolean
  editingNote: ApplicationNote | null
  onStartEditNote: (note: ApplicationNote) => void
  onCancelEditNote: () => void
  onEditingNoteChange: (note: ApplicationNote) => void
  onUpdateNote: () => void
  onDeleteNote: (noteId: string) => void
}

function formatNoteDate(dateStr: string): string {
  const date = new Date(dateStr)
  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin < 1) return 'agora mesmo'
  if (diffMin < 60) return `há ${diffMin} min`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `há ${diffHours} h`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays === 1) return 'ontem'
  if (diffDays < 7) return `há ${diffDays} dias`
  return date.toLocaleString('pt-BR')
}

export const NotesTab: React.FC<NotesTabProps> = ({
  notes,
  newNote,
  onNewNoteChange,
  onAddNote,
  isSavingNotes,
  editingNote,
  onStartEditNote,
  onCancelEditNote,
  onEditingNoteChange,
  onUpdateNote,
  onDeleteNote,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && newNote.trim()) {
      e.preventDefault()
      onAddNote()
    }
  }

  return (
    <div className="space-y-5">
      {/* Composer Card */}
      <div className="rounded-2xl bg-slate-900/60 border border-white/[0.08] p-3.5 sm:p-4 space-y-3">
        <label
          htmlFor="new-note-textarea"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400 block"
        >
          Nova anotação
        </label>
        <textarea
          id="new-note-textarea"
          rows={3}
          value={newNote}
          onChange={(e) => onNewNoteChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ex.: Salário oferecido, impressões da entrevista, dúvidas a tirar..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-y"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">
            Ctrl+Enter para salvar
          </span>
          <button
            type="button"
            onClick={onAddNote}
            disabled={isSavingNotes || !newNote.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            {isSavingNotes ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isSavingNotes ? 'Salvando...' : 'Adicionar nota'}</span>
          </button>
        </div>
      </div>

      {/* Notes List */}
      {notes.length === 0 ? (
        <div className="py-10 px-6 rounded-2xl bg-slate-900/30 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/[0.06] flex items-center justify-center mb-3">
            <FileText className="w-5 h-5 text-slate-500" />
          </div>
          <p className="text-sm font-medium text-slate-300">
            Nenhuma anotação ainda
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Registre feedbacks de entrevistas, pretensão salarial ou pontos
            importantes desta oportunidade.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="group p-4 rounded-2xl bg-slate-900/50 border border-white/[0.07] hover:border-white/[0.12] transition-colors"
            >
              {editingNote?.id === note.id ? (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={editingNote.content}
                    onChange={(e) =>
                      onEditingNoteChange({
                        ...editingNote,
                        content: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-indigo-500/50 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={onCancelEditNote}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={onUpdateNote}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="text-xs text-slate-500"
                      title={new Date(note.created_at).toLocaleString('pt-BR')}
                    >
                      {formatNoteDate(note.created_at)}
                    </span>
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onStartEditNote(note)}
                        className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Editar nota"
                        aria-label="Editar nota"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Excluir nota"
                        aria-label="Excluir nota"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-sm text-slate-200/90 whitespace-pre-wrap leading-relaxed break-words">
                    {note.content}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
