import type { Application, ApplicationWithDetails, Stage } from '../types/database'

const APPLIED_STAGE_RE = /(aplicad|candidatad|enviad)/i
const PRE_APPLICATION_STAGE_RE =
  /(vaga|desejo|nova|selecionad|triagem|review|salva|backlog)/i
const INTERVIEW_STAGE_RE =
  /(entrevista|rh|técnic|tecnic|tech|teste|cliente|case|dinâmica|dinamica|papo)/i
const APPROVED_STAGE_RE = /(aprovad|oferta|offer|proposta|contratad)/i
const REJECTED_STAGE_RE = /(recusad|rejeitad|lost|descart|arquivad|não|nao)/i

const INTERVIEW_PALETTE = ['#8b5cf6', '#a855f7', '#f59e0b', '#06b6d4']
const FALLBACK_PALETTE = [
  '#6366f1',
  '#8b5cf6',
  '#38bdf8',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
]

export interface AnalyticsSummary {
  totalSaved: number
  activeInFunnel: number
  preApplicationCount: number
  appliedCount: number
  appliedRate: number | null
  inInterviewCount: number
  advancedCount: number
  interviewConversionRate: number | null
  averageMatchScore: number | null
  scoredJobsCount: number
}

export function findAppliedStage(stages: Stage[]): Stage | undefined {
  return [...stages]
    .sort((a, b) => a.order - b.order)
    .find((stage) => APPLIED_STAGE_RE.test(stage.name))
}

export function isPreApplicationStage(
  stage: Stage | undefined,
  appliedStage?: Stage
): boolean {
  if (!stage || stage.is_terminal) return false
  if (appliedStage) {
    return stage.order < appliedStage.order
  }
  return PRE_APPLICATION_STAGE_RE.test(stage.name)
}

export function isApplicationSubmitted(
  app: Application,
  stages: Stage[],
  appliedStage?: Stage
): boolean {
  if (app.applied_at) return true

  const anchor = appliedStage ?? findAppliedStage(stages)
  const stage = stages.find((s) => s.id === app.stage_id)
  if (!stage) return false

  if (anchor) {
    return stage.order >= anchor.order
  }

  return stage.is_terminal || !PRE_APPLICATION_STAGE_RE.test(stage.name)
}

export function isInterviewStage(
  stage: Stage | undefined,
  appliedStage?: Stage
): boolean {
  if (!stage || stage.is_terminal) return false
  if (appliedStage) {
    return stage.order > appliedStage.order
  }
  return INTERVIEW_STAGE_RE.test(stage.name)
}

export function isApprovedStage(stage: Stage | undefined): boolean {
  return Boolean(stage && APPROVED_STAGE_RE.test(stage.name))
}

export function isRejectedStage(stage: Stage | undefined): boolean {
  return Boolean(stage && REJECTED_STAGE_RE.test(stage.name))
}

export function getStageSemanticColor(
  stage: Stage,
  index: number,
  appliedStage?: Stage
): string {
  if (stage.is_terminal) {
    if (isApprovedStage(stage)) return '#10b981' // emerald-500
    if (isRejectedStage(stage)) return '#f43f5e' // rose-500
    return '#f43f5e' // rose-500
  }

  if (isPreApplicationStage(stage, appliedStage)) {
    if (stage.order === 1 || /vaga|desejo/i.test(stage.name)) {
      return '#64748b' // slate-500
    }
    return '#38bdf8' // sky-400
  }

  if (
    (appliedStage && stage.id === appliedStage.id) ||
    APPLIED_STAGE_RE.test(stage.name)
  ) {
    return '#6366f1' // indigo-500
  }

  if (isInterviewStage(stage, appliedStage)) {
    const relativeIndex = appliedStage
      ? Math.max(0, stage.order - appliedStage.order - 1)
      : index
    return INTERVIEW_PALETTE[relativeIndex % INTERVIEW_PALETTE.length]
  }

  return FALLBACK_PALETTE[index % FALLBACK_PALETTE.length]
}

export function toLocalDateKey(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function computeAnalyticsSummary(
  applications: ApplicationWithDetails[],
  stages: Stage[]
): AnalyticsSummary {
  const appliedStage = findAppliedStage(stages)
  const stagesById = new Map(stages.map((s) => [s.id, s]))

  const totalSaved = applications.length
  let activeInFunnel = 0
  let preApplicationCount = 0
  let appliedCount = 0
  let inInterviewCount = 0
  let advancedCount = 0
  let matchScoreSum = 0
  let scoredJobsCount = 0

  for (const app of applications) {
    const stage = stagesById.get(app.stage_id)

    if (stage && !stage.is_terminal) {
      activeInFunnel += 1
      if (isPreApplicationStage(stage, appliedStage)) {
        preApplicationCount += 1
      }
      if (isInterviewStage(stage, appliedStage)) {
        inInterviewCount += 1
        advancedCount += 1
      }
    } else if (stage && isApprovedStage(stage)) {
      advancedCount += 1
    }

    if (isApplicationSubmitted(app, stages, appliedStage)) {
      appliedCount += 1
    }

    if (typeof app.matchScore === 'number' && Number.isFinite(app.matchScore)) {
      matchScoreSum += app.matchScore
      scoredJobsCount += 1
    }
  }

  return {
    totalSaved,
    activeInFunnel,
    preApplicationCount,
    appliedCount,
    appliedRate:
      totalSaved > 0 ? Math.round((appliedCount / totalSaved) * 100) : null,
    inInterviewCount,
    advancedCount,
    interviewConversionRate:
      appliedCount > 0
        ? Math.round((advancedCount / appliedCount) * 100)
        : null,
    averageMatchScore:
      scoredJobsCount > 0 ? Math.round(matchScoreSum / scoredJobsCount) : null,
    scoredJobsCount,
  }
}
