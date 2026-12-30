import React, { useState } from 'react'
import {
  ExternalLink,
  Send,
  Banknote,
  Briefcase,
  Clock,
  Users,
  Calendar,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import type { ApplicationWithDetails, Skill } from '../../../types/database'
import type { MatchDetails } from '../../../hooks/useSkills'
import { MatchScoreRing } from '../../MatchScoreRing'
import { SkillTagAutocomplete } from '../../common/SkillTagAutocomplete'

interface JobOverviewSectionProps {
  application: ApplicationWithDetails
  matchDetails: MatchDetails
  userSkills: Skill[]
  appliedAt: string
  onAppliedAtChange: (value: string) => void
  onExtractSkills: () => void
  isExtractingSkills: boolean
  extractFeedback: string | null
  onAddSkill: (skill: Skill) => Promise<void>
  onRemoveSkill: (skillId: string) => Promise<void>
  isExpandedDesktop?: boolean
}

export const JobOverviewSection: React.FC<JobOverviewSectionProps> = ({
  application,
  matchDetails,
  userSkills,
  appliedAt,
  onAppliedAtChange,
  onExtractSkills,
  isExtractingSkills,
  extractFeedback,
  onAddSkill,
  onRemoveSkill,
  isExpandedDesktop = false,
}) => {
  const [isSkillsExpanded, setIsSkillsExpanded] = useState(true)
  const { job, jobSkills = [] } = application

  const jobExternalUrl = job.job_url || job.linkedin_url || job.apply_url
  const applyHref = job.apply_url || job.job_url || job.linkedin_url

  const viewLinkLabel =
    job.source === 'indeed'
      ? 'Ver no Indeed'
      : job.source === 'manual'
        ? 'Ver vaga'
        : 'Ver no LinkedIn'

  const applyButtonLabel =
    job.apply_type === 'easy_apply'
      ? 'Easy Apply (LinkedIn)'
      : job.apply_type === 'indeed_apply'
        ? 'Candidatura simplificada (Indeed)'
        : 'Aplicar na vaga'

  const hasPassiveMetadata = Boolean(
    job.salary_info ||
      job.workplace_type ||
      job.employment_type ||
      job.posted_time_ago ||
      job.applicants_info
  )

  const hasSkills = jobSkills.length > 0
  const matchedCount = matchDetails.matched.length
  const missingCount = matchDetails.missing.length
  const score = matchDetails.score ?? 0

  return (
    <div className={isExpandedDesktop ? 'space-y-5' : 'space-y-4'}>
      {/* Action Bar: Primary & Secondary CTAs separated from metadata */}
      {(applyHref && (job.apply_url || job.apply_type) || jobExternalUrl) && (
        <div className="flex flex-wrap items-center gap-2">
          {(job.apply_url || job.apply_type) && applyHref && (
            <a
              href={applyHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 transition-all"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>{applyButtonLabel}</span>
            </a>
          )}

          {jobExternalUrl && (
            <a
              href={jobExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/[0.1] text-xs font-semibold transition-all"
            >
              <span>{viewLinkLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </a>
          )}
        </div>
      )}

      {/* Passive Metadata Row */}
      {hasPassiveMetadata && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {job.salary_info && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 font-semibold">
              <Banknote className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {job.salary_info}
            </span>
          )}
          {job.workplace_type && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-300 border border-white/[0.07]">
              <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {job.workplace_type}
            </span>
          )}
          {job.employment_type && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-300 border border-white/[0.07]">
              {job.employment_type}
            </span>
          )}
          {job.posted_time_ago && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-400 border border-white/[0.06]">
              <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              {job.posted_time_ago}
            </span>
          )}
          {job.applicants_info && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-400 border border-white/[0.06]">
              <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              {job.applicants_info}
            </span>
          )}
        </div>
      )}

      {/* Inline Editable Application Date */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/50 border border-white/[0.06]">
        <label
          htmlFor={`applied-at-${application.id}`}
          className="text-xs font-medium text-slate-400 flex items-center gap-1.5"
        >
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          Data da aplicação
        </label>
        <input
          id={`applied-at-${application.id}`}
          type="datetime-local"
          value={appliedAt}
          onChange={(e) => onAppliedAtChange(e.target.value)}
          className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 [color-scheme:dark]"
        />
      </div>

      {/* Compact Collapsible Match & Skills Card */}
      <div className="rounded-2xl bg-slate-900/60 border border-white/[0.08]">
        {/* Header Toggle */}
        <button
          type="button"
          onClick={() => setIsSkillsExpanded((prev) => !prev)}
          aria-expanded={isSkillsExpanded}
          className={`w-full p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors cursor-pointer ${
            isSkillsExpanded ? 'rounded-t-2xl' : 'rounded-2xl'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {hasSkills ? (
              <MatchScoreRing score={score} size="md" className="shrink-0" />
            ) : (
              <div className="w-[68px] h-[68px] rounded-full bg-slate-950/80 border border-dashed border-slate-700 flex items-center justify-center shrink-0">
                <span className="text-[11px] font-semibold text-slate-500">
                  N/A
                </span>
              </div>
            )}

            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">
                {hasSkills
                  ? 'Compatibilidade da vaga'
                  : 'Sem skills cadastradas'}
              </div>
              {hasSkills ? (
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                  <span>
                    <strong className="text-slate-200 tabular-nums">
                      {matchedCount}
                    </strong>{' '}
                    de{' '}
                    <strong className="text-slate-200 tabular-nums">
                      {jobSkills.length}
                    </strong>{' '}
                    skills compatíveis
                  </span>
                  {missingCount > 0 ? (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/25 text-[11px] font-medium tabular-nums">
                      {missingCount} faltando
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 text-[11px] font-medium">
                      Match completo
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-0.5 text-xs text-slate-400">
                  Adicione ou extraia skills da descrição para calcular seu match.
                </p>
              )}
            </div>
          </div>

          <span className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800/70 text-slate-400">
            {isSkillsExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {/* Collapsible Body */}
        {isSkillsExpanded && (
          <div className="px-3.5 sm:px-4 pb-4 pt-3 border-t border-white/[0.06] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Skills exigidas ({jobSkills.length})
              </span>

              <div className="flex items-center gap-2 flex-wrap">
                {extractFeedback && (
                  <span className="text-[11px] font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-md">
                    {extractFeedback}
                  </span>
                )}

                {job.description_raw && (
                  <button
                    type="button"
                    onClick={onExtractSkills}
                    disabled={isExtractingSkills}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold transition-all disabled:opacity-50 cursor-pointer"
                    title="Analisar a descrição completa para identificar tecnologias e habilidades"
                  >
                    <Sparkles
                      className={`w-3.5 h-3.5 ${
                        isExtractingSkills ? 'animate-spin' : ''
                      }`}
                    />
                    <span>
                      {isExtractingSkills
                        ? 'Extraindo...'
                        : 'Extrair da descrição'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <SkillTagAutocomplete
              selectedSkills={jobSkills}
              userSkills={userSkills}
              maxVisible={8}
              onAddSkill={onAddSkill}
              onRemoveSkill={onRemoveSkill}
              placeholder="Adicionar skill exigida..."
            />
          </div>
        )}
      </div>
    </div>
  )
}
