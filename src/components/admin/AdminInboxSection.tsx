import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Mail,
  Search,
  X,
  Copy,
  Check,
  Reply,
  Trash2,
  Loader2,
} from 'lucide-react'
import {
  useDeleteContactMessage,
  type AdminContactMessage,
} from '../../hooks/useAdminDashboard'

interface AdminInboxSectionProps {
  messages: AdminContactMessage[]
  isLoading: boolean
}

export const AdminInboxSection: React.FC<AdminInboxSectionProps> = ({
  messages,
  isLoading,
}) => {
  const [search, setSearch] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const deleteMutation = useDeleteContactMessage()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return messages
    return messages.filter(
      (msg) =>
        msg.sender_name.toLowerCase().includes(query) ||
        (msg.user_email ?? '').toLowerCase().includes(query) ||
        msg.message.toLowerCase().includes(query)
    )
  }, [messages, search])

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      setCopiedId(id)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current))
      }, 2000)
    } catch {
      // Clipboard API indisponível no navegador
    }
  }

  const handleConfirmDelete = async (id: string) => {
    setDeleteError(null)
    try {
      await deleteMutation.mutateAsync(id)
      setConfirmDeleteId(null)
    } catch {
      setDeleteError('Não foi possível excluir a mensagem. Tente novamente.')
    }
  }

  return (
    <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por remetente, e-mail ou conteúdo..."
            className="w-full pl-9 pr-9 py-2 bg-slate-950/70 border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpar busca"
              className="p-1 text-slate-500 hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <span className="text-xs text-slate-400 tabular-nums shrink-0">
          {filteredMessages.length}{' '}
          {filteredMessages.length === 1 ? 'mensagem' : 'mensagens'}
        </span>
      </div>

      {deleteError && (
        <div className="mx-5 mt-4 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-center justify-between">
          <span>{deleteError}</span>
          <button
            type="button"
            onClick={() => setDeleteError(null)}
            className="p-0.5 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-slate-800/50 rounded-xl" />
          ))}
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="p-12 text-center">
          <Mail className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-300 text-sm font-medium">
            {search
              ? 'Nenhuma mensagem corresponde à busca.'
              : 'Nenhuma mensagem recebida ainda.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06]">
          {filteredMessages.map((msg) => {
            const isConfirming = confirmDeleteId === msg.id
            const isDeletingThis =
              deleteMutation.isPending && deleteMutation.variables === msg.id
            const isCopied = copiedId === msg.id

            return (
              <div
                key={msg.id}
                className="p-5 hover:bg-slate-800/25 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-2">
                      <span className="font-semibold text-white text-sm">
                        {msg.sender_name}
                      </span>
                      {msg.user_email && (
                        <span className="text-xs text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                          {msg.user_email}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 tabular-nums">
                        {new Date(msg.created_at).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/30 rounded-lg px-2 py-1">
                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => handleConfirmDelete(msg.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-300 hover:text-rose-200 cursor-pointer disabled:opacity-60"
                        >
                          {isDeletingThis && (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          )}
                          Confirmar
                        </button>
                        <span className="text-slate-600">|</span>
                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <>
                        {msg.user_email && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyEmail(msg.id, msg.user_email!)
                              }
                              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                isCopied
                                  ? 'text-emerald-400 bg-emerald-500/10'
                                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                              }`}
                              title={
                                isCopied
                                  ? 'E-mail copiado!'
                                  : `Copiar ${msg.user_email}`
                              }
                            >
                              {isCopied ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <a
                              href={`mailto:${msg.user_email}?subject=Re: Sua mensagem no TrackApply`}
                              className="p-2 text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors"
                              title={`Responder para ${msg.user_email}`}
                            >
                              <Reply className="w-4 h-4" />
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(msg.id)}
                          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Excluir mensagem"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
