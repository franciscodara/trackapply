import React, { useEffect, useState } from 'react'
import {
  MousePointerClick,
  Target,
  KanbanSquare,
  FileText,
  Check,
  Sparkles,
  ArrowRight,
  Building2,
  MapPin,
  Banknote,
  Briefcase,
  Mail,
  StickyNote,
  Users,
  History,
  Image as ImageIcon,
  Play,
} from 'lucide-react'
import { IndeedMiniIcon, LinkedinMiniIcon } from './PlatformIcons'

type StageViewMode = 'simulation' | 'screenshot'

const SCENE_DURATION_MS = 4800

const SCENES = [
  { id: 0, label: 'Captura 1-clique', icon: MousePointerClick },
  { id: 1, label: 'Match de skills', icon: Target },
  { id: 2, label: 'Kanban ao vivo', icon: KanbanSquare },
  { id: 3, label: 'Dossiê da vaga', icon: FileText },
] as const

const MATCH_RING_RADIUS = 46
const MATCH_RING_CIRCUMFERENCE = 2 * Math.PI * MATCH_RING_RADIUS

export const HeroLiveStage: React.FC = () => {
  const [viewMode, setViewMode] = useState<StageViewMode>('simulation')
  const [activeScene, setActiveScene] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (viewMode !== 'simulation' || isPaused || reducedMotion) return
    const timer = window.setTimeout(() => {
      setActiveScene((prev) => (prev + 1) % SCENES.length)
    }, SCENE_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [activeScene, viewMode, isPaused, reducedMotion])

  const matchScore = 94
  const matchDashOffset =
    MATCH_RING_CIRCUMFERENCE - (matchScore / 100) * MATCH_RING_CIRCUMFERENCE

  return (
    <div
      className="relative mx-auto w-full max-w-5xl"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Ambient glow underneath the stage */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -bottom-10 top-12 rounded-[2.5rem] bg-gradient-to-tr from-indigo-600/25 via-violet-600/15 to-emerald-500/20 blur-3xl opacity-75 pointer-events-none"
      />

      {/* Border Beam outer frame */}
      <div className="lp-border-beam relative rounded-2xl sm:rounded-3xl p-[1px] shadow-2xl shadow-black/50">
        <div className="relative rounded-[15px] sm:rounded-[23px] bg-slate-950/95 backdrop-blur-xl border border-white/[0.06] overflow-hidden">
          {/* App Chrome Top Bar */}
          <div className="px-3.5 sm:px-5 py-3 border-b border-white/[0.07] bg-slate-900/70 flex flex-wrap items-center justify-between gap-2">
            {/* Window dots */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
              </div>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 ml-2 rounded-md bg-slate-950/80 border border-white/[0.06] font-mono text-[11px] text-slate-400">
                app.trackapply.com/board
              </span>
            </div>

            {/* Mode Switch */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-950/90 border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setViewMode('simulation')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                  viewMode === 'simulation'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Play className="w-3 h-3" />
                <span>Simulação ao vivo</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('screenshot')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                  viewMode === 'screenshot'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ImageIcon className="w-3 h-3" />
                <span>Captura real</span>
              </button>
            </div>
          </div>

          {viewMode === 'screenshot' ? (
            <div className="p-2 sm:p-4 bg-slate-950">
              <img
                src="/landing/hero.png"
                alt="Captura real do board Kanban do TrackApply"
                className="w-full h-auto rounded-xl border border-white/[0.08] shadow-inner"
                width="1200"
                height="800"
              />
            </div>
          ) : (
            <div>
              {/* Scene selector tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-white/[0.07] bg-slate-900/40">
                {SCENES.map((scene) => {
                  const Icon = scene.icon
                  const isActive = activeScene === scene.id
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setActiveScene(scene.id)}
                      className={`relative px-3 py-3 text-left flex items-center justify-center sm:justify-start gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'text-white bg-white/[0.03]'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-indigo-400' : 'text-slate-500'
                        }`}
                      />
                      <span className="truncate">{scene.label}</span>
                      {isActive && (
                        <span
                          key={`${activeScene}-${isPaused ? 'p' : 'r'}`}
                          className={`absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-indigo-500 via-violet-400 to-emerald-400 ${
                            isPaused || reducedMotion
                              ? ''
                              : 'lp-scene-progress'
                          }`}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Animated Scene Canvas */}
              <div className="relative min-h-[340px] sm:min-h-[370px] p-4 sm:p-8 flex items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.08),transparent_70%)]">
                {/* Scene 0: Captura 1-clique */}
                {activeScene === 0 && (
                  <div
                    key="scene-0"
                    className="lp-stage-in w-full grid grid-cols-1 md:grid-cols-11 gap-4 sm:gap-5 items-center text-left"
                  >
                    {/* Left: Job board mockup */}
                    <div className="md:col-span-5 rounded-2xl bg-slate-900/90 border border-white/[0.08] p-4 sm:p-5 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-semibold">
                            <IndeedMiniIcon className="w-3 h-3 text-blue-400" />
                            Indeed
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/25 text-sky-300 text-[11px] font-semibold">
                            <LinkedinMiniIcon className="w-3 h-3 text-[#0A66C2]" />
                            LinkedIn
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          vaga aberta
                        </span>
                      </div>

                      <div>
                        <h4 className="font-display text-base font-bold text-white leading-snug">
                          Senior Data Engineer
                        </h4>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5" />
                            Cobalt Labs
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            Remoto
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 font-mono">
                          <Banknote className="w-3 h-3" />
                          R$ 14k–18k
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-white/[0.06]">
                          <Briefcase className="w-3 h-3 text-slate-400" />
                          PJ / Remoto
                        </span>
                      </div>

                      <div className="pt-2">
                        <div className="lp-shimmer-sweep relative w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-lg shadow-indigo-500/30">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300" />
                          </span>
                          Capturar no TrackApply
                        </div>
                      </div>
                    </div>

                    {/* Center Flow Arrow */}
                    <div className="md:col-span-1 flex items-center justify-center">
                      <div className="flex md:flex-col items-center gap-1 text-indigo-400">
                        <ArrowRight className="w-6 h-6 rotate-90 md:rotate-0" />
                        <span className="font-mono text-[10px] text-emerald-400">
                          0.4s
                        </span>
                      </div>
                    </div>

                    {/* Right: Captured Card in TrackApply */}
                    <div className="md:col-span-5 rounded-2xl bg-slate-900/95 border border-emerald-500/35 p-4 sm:p-5 space-y-3 shadow-xl shadow-emerald-950/30">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                          <Check className="w-3 h-3" />
                          Capturada no Kanban
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          Coluna: Vagas
                        </span>
                      </div>

                      <div>
                        <h4 className="font-display text-base font-bold text-white leading-snug">
                          Senior Data Engineer
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Cargo, empresa, faixa salarial, descrição e link salvos
                          automaticamente.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['Python', 'SQL', 'Docker', 'AWS', 'Airflow'].map(
                          (skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-[11px] font-medium"
                            >
                              <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Scene 1: Match de skills */}
                {activeScene === 1 && (
                  <div
                    key="scene-1"
                    className="lp-stage-in w-full max-w-3xl rounded-2xl bg-slate-900/85 border border-white/[0.08] p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-6 sm:gap-8 text-left shadow-xl"
                  >
                    {/* Animated Match Ring */}
                    <div className="relative flex items-center justify-center shrink-0">
                      <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl scale-90" />
                      <svg
                        width={120}
                        height={120}
                        viewBox="0 0 120 120"
                        className="-rotate-90 relative z-10"
                      >
                        <circle
                          cx={60}
                          cy={60}
                          r={MATCH_RING_RADIUS}
                          fill="transparent"
                          stroke="currentColor"
                          strokeWidth={9}
                          className="text-slate-800"
                        />
                        <circle
                          cx={60}
                          cy={60}
                          r={MATCH_RING_RADIUS}
                          fill="transparent"
                          stroke="currentColor"
                          strokeWidth={9}
                          strokeLinecap="round"
                          strokeDasharray={MATCH_RING_CIRCUMFERENCE}
                          strokeDashoffset={matchDashOffset}
                          className="text-emerald-400 transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                        <span className="font-mono text-2xl font-bold text-white tabular-nums">
                          {matchScore}%
                        </span>
                        <span className="text-[10px] uppercase tracking-widest text-emerald-300 font-semibold">
                          Match
                        </span>
                      </div>
                    </div>

                    {/* Skill breakdown */}
                    <div className="flex-1 space-y-4 w-full">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-display text-lg font-bold text-white">
                            Compatibilidade com seu currículo
                          </h4>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-white/[0.08] font-mono text-[11px] text-slate-300">
                            curriculo_2026.pdf
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-400 mt-1">
                          Você domina{' '}
                          <strong className="text-emerald-300 font-mono">
                            5 de 6
                          </strong>{' '}
                          competências exigidas por esta vaga.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {['Python', 'SQL', 'Docker', 'AWS', 'Airflow'].map(
                          (skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/35"
                            >
                              <Check className="w-3 h-3 text-emerald-400" />
                              {skill}
                            </span>
                          )
                        )}
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300 border border-dashed border-slate-600">
                          Kubernetes
                          <span className="text-[10px] text-amber-300 font-semibold">
                            · gap
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Scene 2: Kanban ao vivo */}
                {activeScene === 2 && (
                  <div
                    key="scene-2"
                    className="lp-stage-in w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left"
                  >
                    {[
                      {
                        title: 'Vagas',
                        dot: 'bg-slate-400',
                        count: 4,
                        cards: [
                          {
                            role: 'Data Architect',
                            company: 'Nube Tech',
                            source: 'LinkedIn',
                            score: '82%',
                            tone: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
                            active: false,
                          },
                          {
                            role: 'Analytics Engineer',
                            company: 'Velo Data',
                            source: 'Indeed',
                            score: '76%',
                            tone: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
                            active: false,
                          },
                        ],
                      },
                      {
                        title: 'Aplicadas',
                        dot: 'bg-indigo-400',
                        count: 3,
                        cards: [
                          {
                            role: 'Staff BI Lead',
                            company: 'Orbital SA',
                            source: 'LinkedIn',
                            score: '88%',
                            tone: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
                            active: false,
                          },
                        ],
                      },
                      {
                        title: 'Entrevista técnica',
                        dot: 'bg-emerald-400',
                        count: 2,
                        cards: [
                          {
                            role: 'Senior Data Engineer',
                            company: 'Cobalt Labs',
                            source: 'Indeed',
                            score: '94%',
                            tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35',
                            active: true,
                          },
                        ],
                      },
                    ].map((col) => (
                      <div
                        key={col.title}
                        className="rounded-2xl bg-slate-900/75 border border-white/[0.07] p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${col.dot}`}
                            />
                            <span className="text-xs font-semibold text-slate-200">
                              {col.title}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400">
                            {col.count}
                          </span>
                        </div>

                        {col.cards.map((card) => (
                          <div
                            key={card.role}
                            className={`rounded-xl p-3 border transition-all ${
                              card.active
                                ? 'bg-indigo-500/10 border-indigo-500/50 shadow-lg shadow-indigo-950/50 ring-1 ring-indigo-500/25'
                                : 'bg-slate-950/80 border-white/[0.06]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-white leading-snug">
                                {card.role}
                              </span>
                              <span
                                className={`shrink-0 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${card.tone}`}
                              >
                                {card.score}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                              <span>{card.company}</span>
                              <span className="text-[10px] text-slate-500">
                                {card.source}
                              </span>
                            </div>
                            {card.active && (
                              <div className="mt-2 pt-2 border-t border-indigo-500/20 flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                                <Sparkles className="w-3 h-3" />
                                Movido para entrevista
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {/* Scene 3: Dossiê da vaga (2 colunas) */}
                {activeScene === 3 && (
                  <div
                    key="scene-3"
                    className="lp-stage-in w-full rounded-2xl bg-slate-900/85 border border-white/[0.08] overflow-hidden text-left shadow-xl"
                  >
                    <div className="px-4 py-3 border-b border-white/[0.07] bg-slate-900 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-sm font-bold text-white">
                          Senior Data Engineer · Cobalt Labs
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Workspace 2 colunas · tudo em um só lugar
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/35 text-indigo-200 text-[11px] font-semibold">
                        Entrevista técnica
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {/* Left: Tabs & Content */}
                      <div className="md:col-span-7 border-b md:border-b-0 md:border-r border-white/[0.07]">
                        <div className="flex items-center gap-1 px-3 border-b border-white/[0.06] text-[11px] overflow-x-auto no-scrollbar">
                          <span className="py-2.5 px-2.5 border-b-2 border-indigo-500 text-white font-semibold inline-flex items-center gap-1 shrink-0">
                            <StickyNote className="w-3 h-3 text-indigo-400" />
                            Notas (2)
                          </span>
                          <span className="py-2.5 px-2.5 text-slate-400 inline-flex items-center gap-1 shrink-0">
                            <FileText className="w-3 h-3" />
                            Descrição
                          </span>
                          <span className="py-2.5 px-2.5 text-slate-400 inline-flex items-center gap-1 shrink-0">
                            <Users className="w-3 h-3" />
                            Contatos (1)
                          </span>
                          <span className="py-2.5 px-2.5 text-slate-400 inline-flex items-center gap-1 shrink-0">
                            <History className="w-3 h-3" />
                            Histórico
                          </span>
                        </div>
                        <div className="p-4 space-y-2.5">
                          <div className="p-3 rounded-xl bg-slate-950/80 border border-white/[0.06] text-xs text-slate-300 leading-relaxed">
                            <div className="text-[10px] font-mono text-slate-500 mb-1">
                              hoje · 14:20
                            </div>
                            Conversa ótima com o Tech Lead. Pediram revisão de
                            arquitetura Medallion e custos em cloud para a
                            próxima etapa.
                          </div>
                          <div className="p-3 rounded-xl bg-slate-950/60 border border-white/[0.05] text-xs text-slate-400">
                            Pretensão alinhada dentro do budget (R$ 16k PJ).
                          </div>
                        </div>
                      </div>

                      {/* Right: Match + Contact */}
                      <div className="md:col-span-5 p-4 space-y-3 bg-slate-950/40">
                        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                          <span className="text-xs font-semibold text-emerald-200">
                            Compatibilidade
                          </span>
                          <span className="font-mono text-base font-bold text-emerald-300">
                            94%
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/90 border border-white/[0.06] flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-[11px] font-bold text-indigo-300 shrink-0">
                            ML
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              Mariana Lima · Tech Recruiter
                            </div>
                            <div className="text-[11px] text-indigo-300 inline-flex items-center gap-1 truncate">
                              <Mail className="w-3 h-3 shrink-0" />
                              mariana@cobalt.io
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
