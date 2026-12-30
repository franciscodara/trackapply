import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { IndeedMiniIcon } from './PlatformIcons'

export const ShowcaseSection: React.FC = () => {
  return (
    <section className="py-24 bg-slate-900/25 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24 lg:space-y-32">
        {/* Bloco 1 */}
        <div
          data-reveal
          className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16"
        >
          <div className="flex-1 space-y-5">
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Visão Kanban
            </span>
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Um board que acompanha o seu ritmo
            </h3>
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Da descoberta da vaga até a proposta final, tudo em um fluxo
              visual e intuitivo. Movimente os cards entre 8 colunas e saiba
              exatamente em que pé está cada oportunidade.
            </p>
            <ul className="space-y-3 pt-1 text-sm sm:text-base text-slate-300">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                Arraste e solte fluido entre etapas
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                Filtros por origem, empresa, localidade e período
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                Personalize, reordene ou crie novas colunas
              </li>
            </ul>
          </div>

          <div className="flex-1 w-full relative group">
            <div className="absolute -inset-2 bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 blur-2xl rounded-3xl opacity-80" />
            <div className="relative rounded-2xl border border-white/[0.1] bg-slate-900/90 p-2 shadow-2xl overflow-hidden">
              <div className="flex items-center gap-1.5 px-2.5 pb-2 pt-0.5" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
              </div>
              <img
                src="/landing/funcionalidades-1.png"
                alt="Board Kanban completo do TrackApply"
                className="w-full h-auto rounded-xl transition-transform duration-500 group-hover:scale-[1.015]"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        {/* Bloco 2 */}
        <div
          data-reveal
          className="flex flex-col lg:flex-row-reverse items-center gap-12 lg:gap-16"
        >
          <div className="flex-1 space-y-5">
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Workspace da vaga
            </span>
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Cada vaga, um dossiê pronto para a entrevista
            </h3>
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Chegue preparado para cada conversa com o novo workspace em 2
              colunas: consulte seu Match e skills enquanto lê a descrição limpa
              ou escreve anotações.
            </p>
            <ul className="space-y-3 pt-1 text-sm sm:text-base text-slate-300">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                Descrição sanitizada e editável por candidatura
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                Notas com atalho rápido e contatos dos recrutadores
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                Linha do tempo completa de mudanças de status
              </li>
            </ul>
          </div>

          <div className="flex-1 w-full relative group">
            <div className="absolute -inset-2 bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 blur-2xl rounded-3xl opacity-80" />
            <div className="relative rounded-2xl border border-white/[0.1] bg-slate-900/90 p-2 shadow-2xl overflow-hidden">
              <div className="flex items-center gap-1.5 px-2.5 pb-2 pt-0.5" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
              </div>
              <img
                src="/landing/funcionalidades-2.png"
                alt="Detalhe completo do card da vaga"
                className="w-full h-auto rounded-xl transition-transform duration-500 group-hover:scale-[1.015]"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        {/* Bloco 3 */}
        <div
          data-reveal
          className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16"
        >
          <div className="flex-1 space-y-5">
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-400">
              Extensão Chrome
            </span>
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Uma extensão que vive onde você busca vagas
            </h3>
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Navegando no LinkedIn ou no Indeed Brasil? Um clique extrai cargo,
              empresa, descrição, faixa salarial e link — enviando tudo para o
              seu Kanban em tempo real.
            </p>
            <ul className="space-y-3 pt-1 text-sm sm:text-base text-slate-300">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" />
                Captura nativa no LinkedIn e no Indeed Brasil
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" />
                Extração de skills e faixa salarial quando disponível
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" />
                Identificação automática da origem no card
              </li>
            </ul>
          </div>

          <div className="flex-1 w-full relative group">
            <div className="absolute -inset-2 bg-gradient-to-tr from-violet-500/20 to-blue-500/20 blur-2xl rounded-3xl opacity-80" />
            <div className="relative rounded-2xl border border-white/[0.1] bg-slate-900/90 p-2 shadow-2xl overflow-hidden">
              <div className="flex items-center gap-1.5 px-2.5 pb-2 pt-0.5" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
              </div>
              <img
                src="/landing/funcionalidades-3.png"
                alt="Extensão TrackApply em uso no LinkedIn e Indeed"
                className="w-full h-auto rounded-xl transition-transform duration-500 group-hover:scale-[1.015]"
                loading="lazy"
              />
            </div>

            {/* Floating Indeed capture card */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 sm:w-72 rounded-2xl border border-blue-500/35 bg-slate-950/90 backdrop-blur-xl p-4 shadow-2xl shadow-blue-950/50 lp-float">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="inline-flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-semibold">
                    <IndeedMiniIcon className="w-3 h-3 text-blue-400" />
                    Indeed
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold uppercase">
                    Novo
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 font-mono text-[11px] text-emerald-300 font-bold">
                  92% match
                </span>
              </div>
              <p className="text-sm font-semibold text-white leading-snug">
                Data Engineer · Remoto
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Faixa salarial + skills extraídas
              </p>
              <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Capturada no Kanban
                </span>
                <span className="font-mono text-slate-500">1 clique</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
