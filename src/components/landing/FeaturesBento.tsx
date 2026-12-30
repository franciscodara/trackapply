import React from 'react'
import {
  MousePointerClick,
  FileUp,
  KanbanSquare,
  FolderKanban,
  BarChart3,
  Check,
  PlusCircle,
} from 'lucide-react'
import { SpotlightCard } from './SpotlightCard'
import { IndeedMiniIcon, LinkedinMiniIcon } from './PlatformIcons'

export const FeaturesBento: React.FC = () => {
  return (
    <section id="recursos" className="py-24 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-400 mb-3">
            Recursos
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-4">
            Tudo que uma planilha nunca fez por você
          </h2>
          <p className="text-base sm:text-lg text-slate-400">
            Menos tempo copiando links e preenchendo células — mais foco nas
            entrevistas que realmente movem sua carreira.
          </p>
        </div>

        {/* Asymmetric 6-column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {/* Card 1: Captura 1-clique */}
          <SpotlightCard
            dataReveal
            spotlightColor="rgba(99, 102, 241, 0.16)"
            className="md:col-span-3 rounded-3xl bg-slate-900/75 border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between hover:border-indigo-500/35 transition-colors"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center mb-5">
                <MousePointerClick className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-white mb-2">
                Captura em 1 clique no LinkedIn e Indeed
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                Achou uma vaga boa? Um clique na extensão salva cargo, empresa,
                faixa salarial, descrição e link direto no seu board — ou
                cadastre manualmente vagas de indicação e outros portais.
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/90 border border-white/[0.08] text-xs font-medium text-sky-300">
                <LinkedinMiniIcon className="w-3.5 h-3.5 text-[#0A66C2]" />
                LinkedIn
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs font-medium text-blue-200">
                <IndeedMiniIcon className="w-3.5 h-3.5 text-blue-400" />
                Indeed
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/90 border border-white/[0.08] text-xs font-medium text-slate-300">
                <PlusCircle className="w-3.5 h-3.5 text-indigo-400" />
                Manual
              </span>
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <Check className="w-3.5 h-3.5" />
                Salva no board
              </span>
            </div>
          </SpotlightCard>

          {/* Card 2: Match + Currículo PDF/DOCX */}
          <SpotlightCard
            dataReveal
            spotlightColor="rgba(16, 185, 129, 0.16)"
            className="md:col-span-3 rounded-3xl bg-slate-900/75 border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between hover:border-emerald-500/35 transition-colors"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mb-5">
                <FileUp className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-white mb-2">
                Match real a partir do seu currículo
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                Suba seu currículo em PDF ou DOCX. O TrackApply extrai suas
                skills, compara com cada vaga e mostra seu % de compatibilidade
                antes mesmo de enviar sua candidatura.
              </p>
            </div>

            <div className="mt-7 p-3.5 rounded-2xl bg-slate-950/80 border border-white/[0.06] flex items-center gap-4">
              {/* Scanning document mini-visual */}
              <div className="relative w-12 h-14 rounded-lg bg-slate-900 border border-white/[0.1] overflow-hidden shrink-0 flex flex-col justify-center gap-1.5 px-2">
                <span className="h-1 w-full rounded bg-slate-700" />
                <span className="h-1 w-4/5 rounded bg-slate-700" />
                <span className="h-1 w-full rounded bg-slate-700" />
                <span className="h-1 w-3/5 rounded bg-slate-700" />
                <div className="lp-scan-line absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-emerald-400/35 to-emerald-400/70" />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 flex-1">
                {['Python', 'React', 'SQL'].map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  >
                    <Check className="w-2.5 h-2.5" />
                    {skill}
                  </span>
                ))}
              </div>

              <span className="shrink-0 font-mono text-sm font-bold text-emerald-300 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30">
                94%
              </span>
            </div>
          </SpotlightCard>

          {/* Card 3: Kanban customizável */}
          <SpotlightCard
            dataReveal
            spotlightColor="rgba(139, 92, 246, 0.16)"
            className="md:col-span-2 rounded-3xl bg-slate-900/75 border border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between hover:border-violet-500/35 transition-colors"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/25 text-violet-400 flex items-center justify-center mb-4">
                <KanbanSquare className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-white mb-2">
                Kanban feito para processos seletivos
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                8 etapas prontas e totalmente editáveis com arraste e solte
                fluido e data de aplicação automática.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                { dot: 'bg-slate-400', h: 'h-7' },
                { dot: 'bg-indigo-400', h: 'h-10' },
                { dot: 'bg-emerald-400', h: 'h-7' },
              ].map((lane, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-950/80 border border-white/[0.06] p-2 space-y-1.5"
                >
                  <span className={`block w-2 h-2 rounded-full ${lane.dot}`} />
                  <span
                    className={`block w-full ${lane.h} rounded-lg ${
                      idx === 1
                        ? 'bg-indigo-500/25 border border-indigo-500/40'
                        : 'bg-slate-800/80'
                    }`}
                  />
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* Card 4: Dossiê completo */}
          <SpotlightCard
            dataReveal
            spotlightColor="rgba(56, 189, 248, 0.16)"
            className="md:col-span-2 rounded-3xl bg-slate-900/75 border border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between hover:border-sky-500/35 transition-colors"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400 flex items-center justify-center mb-4">
                <FolderKanban className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-white mb-2">
                Dossiê completo por candidatura
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Descrição limpa e editável, notas de entrevista, contatos dos
                recrutadores e histórico de movimentações.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {['Descrição', 'Notas', 'Contatos', 'Histórico'].map(
                (tab, idx) => (
                  <span
                    key={tab}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                      idx === 0
                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                        : 'bg-slate-950/80 text-slate-400 border-white/[0.06]'
                    }`}
                  >
                    {tab}
                  </span>
                )
              )}
            </div>
          </SpotlightCard>

          {/* Card 5: Analytics de funil */}
          <SpotlightCard
            dataReveal
            spotlightColor="rgba(251, 191, 36, 0.14)"
            className="md:col-span-2 rounded-3xl bg-slate-900/75 border border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between hover:border-amber-500/30 transition-colors"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-white mb-2">
                Analytics do seu funil
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Enxergue onde suas candidaturas avançam mais rápido e tome
                decisões baseadas em dados reais.
              </p>
            </div>

            <div className="mt-6 h-14 px-2 flex items-end justify-between gap-2">
              {[
                { h: 'h-full', c: 'from-indigo-500/70 to-indigo-400' },
                { h: 'h-4/5', c: 'from-violet-500/70 to-violet-400' },
                { h: 'h-3/5', c: 'from-sky-500/70 to-sky-400' },
                { h: 'h-2/5', c: 'from-emerald-500/70 to-emerald-400' },
              ].map((bar, idx) => (
                <div
                  key={idx}
                  className={`flex-1 ${bar.h} rounded-t-lg bg-gradient-to-t ${bar.c} opacity-90`}
                />
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
