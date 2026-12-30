import React, { useState } from 'react'
import { User, Shield, Sparkles, Award, FileText, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Navbar } from '../components/layout/Navbar'
import { DonorBadge } from '../components/common/DonorBadge'
import { useBadges } from '../hooks/useBadges'
import { useAuth } from '../context/AuthContext'
import {
  useUserSkills,
  useAddUserSkill,
  useRemoveUserSkill,
  useSyncUserSkillsBatch,
} from '../hooks/useSkills'
import { extractSkillsFromText } from '../lib/skillExtractor'
import { SkillTagAutocomplete } from '../components/common/SkillTagAutocomplete'
import { ResumeUploadButton } from '../components/common/ResumeUploadButton'
import { SkillsImportPreviewModal } from '../components/common/SkillsImportPreviewModal'

export const ProfilePage: React.FC = () => {
  const { user } = useAuth()
  const { active: activeBadges } = useBadges()
  const { data: userSkills = [] } = useUserSkills()
  const addMutation = useAddUserSkill()
  const removeMutation = useRemoveUserSkill()
  const syncBatchMutation = useSyncUserSkillsBatch()

  // --- Estado: Importação por Texto ---
  const [showImportBox, setShowImportBox] = useState(false)
  const [importText, setImportText] = useState('')
  const [lastImportCount, setLastImportCount] = useState<number | null>(null)

  // --- Estado: Upload de Currículo ---
  const [resumeImportCount, setResumeImportCount] = useState<number | null>(null)

  // --- Estado: Preview modal (texto manual) ---
  const [textPreviewSkills, setTextPreviewSkills] = useState<string[]>([])
  const [showTextPreview, setShowTextPreview] = useState(false)

  const handleImportText = () => {
    if (!importText.trim()) return
    const extracted = extractSkillsFromText(importText)
    if (extracted.length === 0) {
      setLastImportCount(0)
      return
    }
    // Abre o preview modal para o usuário revisar antes de salvar
    setTextPreviewSkills(extracted)
    setShowTextPreview(true)
  }

  const handleTextConfirm = async (selectedSkills: string[]) => {
    try {
      const res = await syncBatchMutation.mutateAsync(selectedSkills)
      setLastImportCount(res?.count ?? selectedSkills.length)
      setImportText('')
      setShowImportBox(false)
      setShowTextPreview(false)
      setTextPreviewSkills([])
    } catch (err: any) {
      console.error('[ProfilePage] erro ao salvar skills:', err)
    }
  }

  const selectedSkills = userSkills
    .map((us) => us.skill)
    .filter(Boolean) as any[]

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Profile Card / Header Hero */}
        <div className="rounded-3xl bg-slate-900 border border-slate-800/80 p-8 sm:p-10 relative overflow-hidden shadow-2xl">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-violet-500/10 rounded-full blur-[80px] pointer-events-none translate-y-1/2 -translate-x-1/3" />
          
          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 w-full sm:w-auto">
              {avatarUrl ? (
                <img 
                  src={avatarUrl} 
                  alt="Avatar do Usuário" 
                  className="w-24 h-24 sm:w-20 sm:h-20 rounded-2xl object-cover shadow-xl shadow-indigo-500/20 border-2 border-indigo-500/30"
                />
              ) : (
                <div className="w-24 h-24 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-xl shadow-indigo-500/20">
                  <User className="w-10 h-10 text-white" />
                </div>
              )}
              
              <div className="text-center sm:text-left mt-2 sm:mt-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {user?.user_metadata?.full_name || 'Meu Perfil & Habilidades'}
                </h1>
                <p className="text-slate-400 mt-1 font-medium">
                  {user?.email}
                </p>
                {user?.user_metadata?.full_name && (
                  <p className="text-[10px] text-indigo-400 mt-2 font-bold uppercase tracking-widest">
                    Perfil Principal
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center sm:items-end gap-3 w-full sm:w-auto">
              {activeBadges.length > 0 ? (
                <div className="flex flex-wrap justify-center sm:justify-end gap-2">
                  {activeBadges.map((b) => (
                    <DonorBadge key={b.id} type={b.badge_type} />
                  ))}
                </div>
              ) : (
                <Link
                  to="/apoiar"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Apoie o projeto
                </Link>
              )}
              {activeBadges.length > 0 && (
                <Link to="/apoiar" className="text-[11px] text-slate-500 hover:text-slate-300">
                  Renovar ou mudar selo
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* User Skills Section */}
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800/80 p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">
                  Minhas Skills do Perfil
                </h2>
              </div>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                Estas habilidades são comparadas automaticamente com as exigidas
                em cada vaga para calcular a sua porcentagem de compatibilidade (Match Score).
              </p>
            </div>

            <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-bold border border-slate-700">
              {userSkills.length} skills
            </span>
          </div>

          {/* ── BLOCO 1: Importar Currículo ────────────────────────────── */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-violet-500/20 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400 mb-2">
              📄 Importar pelo Currículo
            </p>
            <p className="text-xs text-slate-400">
              Faça upload do seu currículo em <strong>.pdf</strong>, <strong>.doc</strong> ou{' '}
              <strong>.docx</strong>. Processamos localmente — nenhum arquivo é enviado.
            </p>
            <div className="flex items-center gap-3 flex-wrap mt-3">
              <ResumeUploadButton
                onSuccess={(count) => setResumeImportCount(count)}
              />
              {resumeImportCount !== null && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                  {resumeImportCount === 0
                    ? 'Nenhuma skill detectada no currículo'
                    : `${resumeImportCount} skills importadas do currículo!`}
                </span>
              )}
            </div>
          </div>

          {/* ── BLOCO 2: Importar do LinkedIn ───────────────────── */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-indigo-500/20 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              🔗 Importar pelo Perfil LinkedIn
            </p>

            <div className="space-y-1">
              <p className="text-xs text-slate-300 font-medium">
                Colar texto do “Sobre” (About) ✨
              </p>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside">
                  <li>Abra seu perfil do LinkedIn no navegador</li>
                  <li>Role até a seção <strong className="text-slate-300">“Sobre” (About)</strong></li>
                  <li>Clique em <strong className="text-slate-300">“ver mais”</strong> para expandir o texto completo</li>
                  <li>Selecione e copie todo o texto</li>
                  <li>Cole abaixo e clique em <strong className="text-slate-300">“Analisar”</strong></li>
                </ol>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Cole aqui o texto do seu 'Sobre' do LinkedIn..."
                  rows={4}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleImportText}
                    disabled={syncBatchMutation.isPending || !importText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {syncBatchMutation.isPending ? 'Analisando...' : 'Analisar & Adicionar Skills'}
                  </button>
                </div>
                {lastImportCount !== null && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    {lastImportCount === 0 ? 'Nenhuma tecnologia detectada' : `${lastImportCount} skills adicionadas!`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── BLOCO 3: Importar por Texto livre ─────────────────── */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-700/50 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              📝 Colar qualquer texto com skills
            </p>
            <p className="text-xs text-slate-500">
              Cole qualquer texto: descrição de vaga, resumo, portfólio ou bio. Detectamos as tecnologias automaticamente.
            </p>
            
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowImportBox(!showImportBox)
                  setLastImportCount(null)
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 text-sm font-semibold transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Colar Texto / Bio do LinkedIn ✨</span>
              </button>

              {lastImportCount !== null && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                  {lastImportCount === 0
                    ? 'Nenhuma tecnologia detectada'
                    : `${lastImportCount} skills cadastradas/sincronizadas!`}
                </span>
              )}
            </div>

            {showImportBox && (
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <p className="text-xs text-slate-300">
                  Cole aqui o texto do seu <strong>Sobre (About)</strong> ou resumo do
                  currículo/LinkedIn. Identificamos as tecnologias e adicionamos ao seu perfil:
                </p>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Cole aqui o texto da sua Bio / Resumo profissional..."
                  rows={4}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImportBox(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleImportText}
                    disabled={syncBatchMutation.isPending || !importText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {syncBatchMutation.isPending ? 'Analisando...' : 'Analisar & Adicionar Skills'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Skills manuais ──────────────────────────────────────── */}
          <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <SkillTagAutocomplete
              selectedSkills={selectedSkills}
              userSkills={selectedSkills}
              onAddSkill={async (skill) => {
                await addMutation.mutateAsync(skill.id)
              }}
              onRemoveSkill={async (skillId) => {
                const link = userSkills.find((us) => us.skill_id === skillId)
                if (link) {
                  await removeMutation.mutateAsync(link.id)
                }
              }}
              placeholder="Adicionar habilidade ao meu perfil (ex.: React, TypeScript, Node.js)..."
            />
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 flex-shrink-0" />
            <p className="text-xs text-indigo-200 leading-relaxed">
              <strong>Dica de Match:</strong> Quanto mais completo for o seu perfil de
              skills, mais precisas serão as pontuações de compatibilidade no Kanban!
            </p>
          </div>
        </div>
      </main>

      {/* Modal Preview Texto Manual */}
      {showTextPreview && (
        <SkillsImportPreviewModal
          title="Skills detectadas no texto"
          source="Texto colado manualmente"
          skills={textPreviewSkills}
          onConfirm={handleTextConfirm}
          onClose={() => {
            setShowTextPreview(false)
            setTextPreviewSkills([])
          }}
        />
      )}
    </div>
  )
}
