import React from 'react'

const STEPS = [
  {
    number: '01',
    title: 'Instale e capture',
    description:
      'Adicione a extensão ao Chrome e salve vagas do LinkedIn ou do Indeed com 1 clique. Sem copiar e colar.',
    image: '/landing/como-funciona-1.png',
    alt: 'Instale a extensão e capture vagas com 1 clique',
  },
  {
    number: '02',
    title: 'Organize no Kanban',
    description:
      'A vaga cai automaticamente na coluna "Vagas" do seu board. É só arrastar pelas etapas conforme o processo avança.',
    image: '/landing/como-funciona-2.png',
    alt: 'Vagas organizadas no Kanban do TrackApply',
  },
  {
    number: '03',
    title: 'Aplique com estratégia',
    description:
      'Importe seu currículo, confira seu % de match e concentre sua energia nas oportunidades com mais aderência.',
    image: '/landing/como-funciona-3.png',
    alt: 'Match de skills entre perfil e vaga',
  },
]

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="como-funciona"
      className="py-24 relative scroll-mt-20 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400 mb-3">
            Como funciona
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Do clique à aprovação em 3 movimentos
          </h2>
          <p className="text-base sm:text-lg text-slate-400">
            Menos burocracia, mais tempo para se preparar e conquistar a vaga
            certa.
          </p>
        </div>

        <div className="relative">
          {/* Animated horizontal flow line (desktop only) */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-5 left-[16%] right-[16%] h-[2px] lp-flow-line rounded-full opacity-70 pointer-events-none"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {STEPS.map((step) => (
              <div
                key={step.number}
                data-reveal
                className="group relative flex flex-col items-center text-center"
              >
                {/* Step Number Pill */}
                <div className="relative z-10 mb-6 w-10 h-10 rounded-full bg-slate-950 border border-indigo-500/50 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                  {step.number}
                </div>

                {/* Screenshot Frame */}
                <div className="w-full aspect-[4/3] rounded-2xl border border-white/[0.08] bg-slate-900/60 overflow-hidden mb-6 shadow-xl group-hover:border-indigo-500/35 transition-colors">
                  <img
                    src={step.image}
                    alt={step.alt}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>

                <h3 className="font-display text-xl font-bold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-sm">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
