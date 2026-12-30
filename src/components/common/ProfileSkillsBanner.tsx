import React from 'react'
import { ExternalLink, ArrowRight, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ResumeUploadButton } from './ResumeUploadButton'

interface ProfileSkillsBannerProps {
  onImportSuccess?: (count: number) => void
}

/**
 * Banner contextual exibido no board quando o usuário não tem nenhuma skill
 * cadastrada no perfil — incentiva a importar currículo ou ir ao perfil.
 */
export const ProfileSkillsBanner: React.FC<ProfileSkillsBannerProps> = ({
  onImportSuccess,
}) => {
  const navigate = useNavigate()

  return (
    <div className="mx-4 sm:mx-6 lg:mx-8 mb-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-indigo-500/10 border border-indigo-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
      {/* Texto */}
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-indigo-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">
            Seu perfil de skills está vazio
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Importe seu currículo ou perfil LinkedIn para calcular a
            compatibilidade com as vagas no Kanban.
          </p>
        </div>
      </div>

      {/* Ações */}
      <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
        <ResumeUploadButton
          variant="default"
          onSuccess={onImportSuccess}
        />

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-all border border-slate-700 whitespace-nowrap"
        >
          <ExternalLink className="w-4 h-4 text-blue-400" />
          Via LinkedIn
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
