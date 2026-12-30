import React, { useState } from 'react'
import {
  Plus,
  Mail,
  Phone,
  Edit2,
  Trash2,
  Users,
  Copy,
  Check,
} from 'lucide-react'
import type { Contact } from '../../../types/database'

interface ContactsTabProps {
  contacts: Contact[]
  editingContact: Partial<Contact> | null
  onSetEditingContact: (contact: Partial<Contact> | null) => void
  onSaveContact: (e: React.FormEvent) => void
  onDeleteContact: (contactId: string) => void
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export const ContactsTab: React.FC<ContactsTabProps> = ({
  contacts,
  editingContact,
  onSetEditingContact,
  onSaveContact,
  onDeleteContact,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 2000)
    } catch {
      // Clipboard API unavailable
    }
  }

  const handleOpenNewContact = () => {
    onSetEditingContact({
      name: '',
      role: 'Recrutador(a)',
      email: '',
      phone: '',
      notes: '',
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Envolvidos no Processo
        </h4>
        <button
          type="button"
          onClick={handleOpenNewContact}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-sm cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar Contato
        </button>
      </div>

      {/* Editing / Creation Form */}
      {editingContact && (
        <form
          onSubmit={onSaveContact}
          className="p-4 rounded-2xl bg-slate-900/80 border border-indigo-500/40 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">
                Nome *
              </label>
              <input
                type="text"
                required
                value={editingContact.name || ''}
                onChange={(e) =>
                  onSetEditingContact({
                    ...editingContact,
                    name: e.target.value,
                  })
                }
                placeholder="Nome do contato"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">
                Cargo / Papel *
              </label>
              <input
                type="text"
                required
                value={editingContact.role || ''}
                onChange={(e) =>
                  onSetEditingContact({
                    ...editingContact,
                    role: e.target.value,
                  })
                }
                placeholder="Ex.: Tech Recruiter, Hiring Manager"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={editingContact.email || ''}
                onChange={(e) =>
                  onSetEditingContact({
                    ...editingContact,
                    email: e.target.value,
                  })
                }
                placeholder="contato@empresa.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">
                Telefone / LinkedIn
              </label>
              <input
                type="text"
                value={editingContact.phone || ''}
                onChange={(e) =>
                  onSetEditingContact({
                    ...editingContact,
                    phone: e.target.value,
                  })
                }
                placeholder="+55 11 99999-9999"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onSetEditingContact(null)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      )}

      {/* Contacts List */}
      {contacts.length === 0 && !editingContact ? (
        <div className="py-10 px-6 rounded-2xl bg-slate-900/30 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/[0.06] flex items-center justify-center mb-3">
            <Users className="w-5 h-5 text-slate-500" />
          </div>
          <p className="text-sm font-medium text-slate-300">
            Nenhum contato adicionado
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Salve recrutadores, lideranças ou indicações ligadas a esta
            candidatura.
          </p>
          <button
            type="button"
            onClick={handleOpenNewContact}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar primeiro contato
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((c) => {
            const emailKey = `${c.id}-email`
            const phoneKey = `${c.id}-phone`

            return (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-slate-900/60 border border-white/[0.07] hover:border-white/[0.12] transition-colors flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
                    {getInitials(c.name)}
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h5 className="text-sm font-bold text-white truncate">
                        {c.name}
                      </h5>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-white/[0.06] text-slate-300 text-[11px] font-medium">
                        {c.role}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400">
                      {c.email && (
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <a
                            href={`mailto:${c.email}`}
                            className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 hover:underline truncate"
                          >
                            <Mail className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{c.email}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyValue(emailKey, c.email!)}
                            className="p-1 rounded-md text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Copiar e-mail"
                            aria-label="Copiar e-mail"
                          >
                            {copiedKey === emailKey ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </span>
                      )}

                      {c.phone && (
                        <span className="inline-flex items-center gap-1">
                          <span className="inline-flex items-center gap-1 text-slate-300">
                            <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            {c.phone}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyValue(phoneKey, c.phone!)}
                            className="p-1 rounded-md text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Copiar telefone"
                            aria-label="Copiar telefone"
                          >
                            {copiedKey === phoneKey ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSetEditingContact(c)}
                    className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Editar contato"
                    aria-label="Editar contato"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteContact(c.id)}
                    className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Excluir contato"
                    aria-label="Excluir contato"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
