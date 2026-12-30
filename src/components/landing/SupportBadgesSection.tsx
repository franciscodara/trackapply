import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { SpotlightCard } from './SpotlightCard'

const BADGE_TIERS = [
  {
    name: 'Bronze',
    price: 'R$ 19,90',
    titleColor: 'text-amber-500',
    spotlight: 'rgba(245, 158, 11, 0.14)',
    featured: false,
  },
  {
    name: 'Prata',
    price: 'R$ 24,90',
    titleColor: 'text-slate-300',
    spotlight: 'rgba(203, 213, 225, 0.12)',
    featured: false,
  },
  {
    name: 'Ouro',
    price: 'R$ 29,90',
    titleColor: 'text-yellow-400',
    spotlight: 'rgba(250, 204, 21, 0.14)',
    featured: false,
  },
  {
    name: 'Diamante',
    price: 'R$ 34,90',
    titleColor: 'text-cyan-300',
    spotlight: 'rgba(99, 102, 241, 0.24)',
    featured: true,
  },
]

export const SupportBadgesSection: React.FC = () => {
  return (
    <section
      id="apoiar"
      className="py-24 border-t border-white/[0.06] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400 mb-3">
            Apoio comunitário
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Grátis para sempre. Mantido por quem conquista a próxima vaga.
          </h2>
          <p className="text-base sm:text-lg text-slate-400">
            Todas as funcionalidades são gratuitas para todo mundo. Se o
            TrackApply te ajudou, apoie com uma doação única anual e exiba um
            selo especial no seu perfil.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BADGE_TIERS.map((tier) => (
            <div key={tier.name} className={tier.featured ? 'relative lg:-translate-y-3' : 'relative'}>
              {tier.featured && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-indigo-500 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-indigo-500/30 whitespace-nowrap">
                  Melhor valor
                </div>
              )}
              <SpotlightCard
                dataReveal
                spotlightColor={tier.spotlight}
                className={`h-full rounded-3xl p-7 flex flex-col ${
                  tier.featured
                    ? 'bg-slate-900/90 border-2 border-indigo-500/80 shadow-xl shadow-indigo-500/15'
                    : 'bg-slate-900/70 border border-white/[0.08] hover:border-white/[0.16] transition-colors'
                }`}
              >
                <div className="flex flex-col h-full">
                  <h3 className={`font-display text-lg font-bold mb-2 ${tier.titleColor}`}>
                    {tier.name}
                  </h3>
                  <div className="mb-3">
                    <span className="font-mono text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      {tier.price}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-8 min-h-[2rem]">
                    Doação única anual. Sem cobrança automática.
                  </p>
                  <Link
                    to="/apoiar"
                    className={`mt-auto w-full py-3 px-4 rounded-xl text-sm font-semibold text-center text-white transition-all ${
                      tier.featured
                        ? 'lp-shimmer-sweep bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30'
                        : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  >
                    Apoiar
                  </Link>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>

        {/* Selo Membro Jedi with emerald border beam */}
        <div data-reveal className="relative mt-16 max-w-4xl mx-auto">
          <div className="lp-border-beam lp-border-beam-emerald rounded-3xl p-[1px] shadow-2xl shadow-emerald-950/30">
            <div className="relative overflow-hidden rounded-[23px] bg-slate-950/95 p-7 sm:p-10">
              <div className="lp-orb absolute -top-20 -right-20 w-64 h-64 rounded-full bg-emerald-500/12 blur-3xl pointer-events-none" />
              <div className="relative flex flex-col md:flex-row items-center gap-7 sm:gap-8">
                <div className="lp-float shrink-0 w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/15">
                  <Sparkles className="w-9 h-9" />
                </div>

                <div className="flex-1 text-center md:text-left">
                  <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-2">
                    Selo especial
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2.5">
                    Membro Jedi
                  </h3>
                  <p className="text-sm sm:text-base text-slate-400 mb-5 leading-relaxed">
                    Quer apoiar com outro valor? Escolha quanto doar, a partir
                    de R$ 5,00, e entre para a ordem dos apoiadores do
                    TrackApply. O selo pode ser combinado com qualquer outro.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 text-xs">
                    <span className="px-3 py-1 rounded-full bg-slate-900 text-slate-300 border border-white/[0.08]">
                      Valor livre
                    </span>
                    <span className="px-3 py-1 rounded-full bg-slate-900 text-slate-300 border border-white/[0.08]">
                      Válido por 13 meses
                    </span>
                    <span className="px-3 py-1 rounded-full bg-slate-900 text-slate-300 border border-white/[0.08]">
                      Sem cobrança automática
                    </span>
                  </div>
                </div>

                <Link
                  to="/apoiar"
                  className="lp-shimmer-sweep group shrink-0 inline-flex items-center justify-center px-7 py-4 rounded-xl text-sm sm:text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25 transition-all hover:scale-[1.02]"
                >
                  <span>Quero ser Jedi</span>
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
