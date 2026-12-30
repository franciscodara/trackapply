import React, { useState, useEffect } from 'react'
import {
  X,
  Briefcase,
  Building2,
  MapPin,
  Link,
  FileText,
  Layers,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { useUIStore } from '../../store/useUIStore'
import { useStages } from '../../hooks/useStages'
import { useCreateManualApplication } from '../../hooks/useApplications'

export const AddManualJobModal: React.FC = () => {
  const isOpen = useUIStore((state) => state.isAddManualJobOpen)
  const selectedStageId = useUIStore((state) => state.selectedStageIdForManualJob)
  const closeAddManualJob = useUIStore((state) => state.closeAddManualJob)

  const { data: stages = [] } = useStages()
  const createMutation = useCreateManualApplication()

  const [title, setTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [location, setLocation] = useState('')
  const [applyUrl, setApplyUrl] = useState('')
  const [description, setDescription] = useState('')
  const [stageId, setStageId] = useState('')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Sincroniza stage selecionado ao abrir o modal
  useEffect(() => {
    if (isOpen) {
      setStageId(selectedStageId || stages[0]?.id || '')
      setTitle('')
      setCompanyName('')
      setLocation('')
      setApplyUrl('')
      setDescription('')
      setSuccessMsg(null)
      setErrorMsg(null)
    }
  }, [isOpen, selectedStageId, stages])

  if (!isOpen) return null

  const isValid = title.trim() !== '' && companyName.trim() !== '' && stageId !== ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return

    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        company_name: companyName.trim(),
        location: location.trim() || undefined,
        apply_url: applyUrl.trim() || undefined,
        description_raw: description.trim() || undefined,
        stage_id: stageId,
      })
      setSuccessMsg('Vaga adicionada com sucesso ao seu Kanban!')
      setTimeout(() => {
        closeAddManualJob()
      }, 1200)
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao adicionar vaga. Tente novamente.')
    }
  }

  const selectedStageName = stages.find((s) => s.id === stageId)?.name ?? ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAddManualJob()
      }}
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">

        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30">
                <Plus className="w-4 h-4 text-indigo-400" />
              </div>
              Adicionar Vaga Manualmente
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Indicações, sites externos, e-mails e outras fontes
            </p>
          </div>
          <button
            type="button"
            onClick={closeAddManualJob}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 overflow-y-auto space-y-4 flex-1">

            {/* Cargo */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                Cargo / Título
                <span className="text-rose-400">*</span>
              </label>
              <input
                id="manual-job-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Engenheiro de Dados Sênior"
                autoFocus
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Empresa */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                Empresa
                <span className="text-rose-400">*</span>
              </label>
              <input
                id="manual-job-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex.: Mercado Livre"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Localização + URL lado a lado */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  Localização
                </label>
                <input
                  id="manual-job-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex.: Remoto / SP"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Link className="w-3.5 h-3.5 text-slate-500" />
                  Link da Vaga
                </label>
                <input
                  id="manual-job-url"
                  type="url"
                  value={applyUrl}
                  onChange={(e) => setApplyUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* Coluna do Kanban */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                Adicionar na Coluna
                <span className="text-rose-400">*</span>
              </label>
              <select
                id="manual-job-stage"
                value={stageId}
                onChange={(e) => setStageId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
              >
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>
              {selectedStageName && (
                <p className="text-[11px] text-slate-500">
                  O card será criado na coluna <span className="text-indigo-400 font-medium">"{selectedStageName}"</span>
                </p>
              )}
            </div>

            {/* Descrição */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                Descrição da Vaga
                <span className="text-[10px] text-slate-500 font-normal ml-1">
                  (opcional — skills extraídas automaticamente)
                </span>
              </label>
              <textarea
                id="manual-job-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Cole aqui o texto da vaga para extração automática de habilidades técnicas..."
                rows={4}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              />
            </div>

            {/* Feedback messages */}
            {successMsg && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {errorMsg}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between gap-3 flex-shrink-0">
            <p className="text-[11px] text-slate-500">
              <span className="text-rose-400">*</span> Campos obrigatórios
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeAddManualJob}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-300 hover:text-white transition-colors"
              >
                Cancelar
              </button>
              <button
                id="manual-job-submit"
                type="submit"
                disabled={!isValid || createMutation.isPending}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center gap-2 transition-all"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Adicionando...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Adicionar Vaga
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
