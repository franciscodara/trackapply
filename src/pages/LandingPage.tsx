import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, PlusCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { LandingNavbar } from '../components/landing/LandingNavbar'
import { HeroKineticBackdrop } from '../components/landing/HeroKineticBackdrop'
import { HeroLiveStage } from '../components/landing/HeroLiveStage'
import { LandingMarquee } from '../components/landing/LandingMarquee'
import { FeaturesBento } from '../components/landing/FeaturesBento'
import { HowItWorksSection } from '../components/landing/HowItWorksSection'
import { ShowcaseSection } from '../components/landing/ShowcaseSection'
import { SupportBadgesSection } from '../components/landing/SupportBadgesSection'
import {
  IndeedMiniIcon,
  LinkedinMiniIcon,
} from '../components/landing/PlatformIcons'
import { GitHubIcon, GITHUB_REPO_URL } from '../components/common/GitHubIcon'

export const LandingPage: React.FC = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Revela elementos [data-reveal] ao entrarem na viewport
  useEffect(() => {
    if (loading || user) return
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [loading, user])

  // Redireciona imediatamente para o board se já houver sessão ativa
  useEffect(() => {
    if (!loading && user) {
      navigate('/board', { replace: true })
    }
  }, [user, loading, navigate])

  if (loading || user) {
    return <div className="min-h-screen bg-slate-950" />
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 overflow-x-hidden">
      <LandingNavbar />

      <main>
        {/* Hero Cinético */}
        <section className="relative pt-28 pb-20 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28 overflow-hidden">
          <HeroKineticBackdrop />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="lp-hero-in lp-hero-in-1 inline-flex items-center gap-2 px-4 py-1.5 mb-7 rounded-full border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-md text-emerald-300 text-xs sm:text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              100% gratuito · LinkedIn + Indeed + Manual · Sem cartão
            </div>

            <h1 className="lp-hero-in lp-hero-in-2 font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[64px] font-extrabold text-white tracking-tight mb-6 max-w-4xl mx-auto leading-[1.08]">
              Transforme centenas de abas abertas em um funil claro até a{' '}
              <span className="lp-gradient-text">sua oferta</span>
            </h1>

            <p className="lp-hero-in lp-hero-in-3 text-base sm:text-lg lg:text-xl text-slate-400 mb-9 max-w-2xl mx-auto leading-relaxed">
              Salve vagas do LinkedIn e do Indeed em 1 clique, descubra seu match
              real de skills com seu currículo e acompanhe cada entrevista em um
              Kanban feito para candidatos.
            </p>

            <div className="lp-hero-in lp-hero-in-4 flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-4">
              <Link
                to="/auth"
                className="lp-shimmer-sweep group w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/25 hover:bg-indigo-500 transition-all hover:scale-[1.02]"
              >
                <span>Criar conta grátis</span>
                <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#como-funciona"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-slate-200 bg-slate-900/80 backdrop-blur-md border border-white/[0.12] rounded-xl hover:bg-slate-800 hover:text-white transition-all"
              >
                Ver como funciona
              </a>
            </div>

            <p className="lp-hero-in lp-hero-in-4 text-xs text-slate-500 mb-8">
              Pronto em menos de 2 min · Acesso completo gratuito
            </p>

            {/* Destaque de credibilidade: plataformas suportadas */}
            <div className="lp-hero-in lp-hero-in-4 mb-12 sm:mb-16 max-w-4xl mx-auto">
              <div className="flex items-center justify-center gap-3 mb-4">
                <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-slate-700" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-400 font-semibold">
                  Integração nativa em 1 clique
                </span>
                <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-slate-700" />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                {/* LinkedIn — Brand Card Principal */}
                <div className="group inline-flex items-center gap-3.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl bg-gradient-to-b from-[#0A66C2]/20 to-slate-900/90 border border-[#0A66C2]/45 hover:border-[#0A66C2]/80 backdrop-blur-md shadow-[0_0_28px_rgba(10,102,194,0.22)] hover:shadow-[0_0_36px_rgba(10,102,194,0.38)] transition-all duration-300 hover:-translate-y-0.5 text-left">
                  <div className="w-10 h-10 rounded-xl bg-[#0A66C2] text-white flex items-center justify-center shadow-lg shadow-[#0A66C2]/40 shrink-0">
                    <LinkedinMiniIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-display text-base sm:text-lg font-bold text-white tracking-tight leading-none">
                      LinkedIn
                    </div>
                    <div className="text-[11px] text-sky-200/80 mt-1 leading-none">
                      Captura nativa em 1 clique
                    </div>
                  </div>
                </div>

                {/* Indeed — Brand Card Principal + Novo */}
                <div className="group inline-flex items-center gap-3.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl bg-gradient-to-b from-[#2164F3]/20 to-slate-900/90 border border-blue-500/50 hover:border-blue-400/85 backdrop-blur-md shadow-[0_0_30px_rgba(33,100,243,0.26)] hover:shadow-[0_0_38px_rgba(33,100,243,0.42)] transition-all duration-300 hover:-translate-y-0.5 text-left">
                  <div className="w-10 h-10 rounded-xl bg-[#2164F3] text-white flex items-center justify-center shadow-lg shadow-[#2164F3]/40 shrink-0">
                    <IndeedMiniIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base sm:text-lg font-bold text-white tracking-tight leading-none">
                        Indeed
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold uppercase tracking-wider leading-none">
                        Novo
                      </span>
                    </div>
                    <div className="text-[11px] text-blue-200/80 mt-1 leading-none">
                      Vagas, skills e faixa salarial
                    </div>
                  </div>
                </div>

                {/* Cadastro manual — Complementar discreto */}
                <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/75 border border-white/[0.1] hover:border-indigo-500/40 backdrop-blur-md text-left transition-all duration-300">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                    <PlusCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-200 leading-none">
                      Cadastro manual
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 leading-none">
                      Qualquer outro site
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Palco Interativo do Produto */}
            <div className="lp-hero-in lp-hero-in-5">
              <HeroLiveStage />
            </div>
          </div>
        </section>

        <LandingMarquee />
        <FeaturesBento />
        <HowItWorksSection />
        <ShowcaseSection />
        <SupportBadgesSection />

        {/* CTA Final */}
        <section className="py-24 sm:py-28 relative overflow-hidden border-t border-white/[0.06]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-indigo-600/[0.04]"
          />
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[380px] bg-indigo-500/20 blur-[130px] rounded-full pointer-events-none"
          />

          <div
            data-reveal
            className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10"
          >
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight mb-6 leading-tight">
              Pare de perder vagas boas no meio de abas e planilhas
            </h2>
            <p className="text-base sm:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              Crie sua conta em menos de 2 minutos, instale a extensão e comece
              a acompanhar suas candidaturas com clareza hoje mesmo.
            </p>
            <Link
              to="/auth"
              className="lp-shimmer-sweep group inline-flex items-center justify-center px-10 py-4 sm:py-5 text-base sm:text-lg font-semibold text-white bg-indigo-600 rounded-xl shadow-xl shadow-indigo-600/25 hover:bg-indigo-500 transition-all hover:scale-[1.02]"
            >
              <span>Criar minha conta grátis</span>
              <ArrowRight className="ml-2 w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </main>

      {/* Rodapé */}
      <footer className="border-t border-white/[0.06] bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5 opacity-80 hover:opacity-100 transition-opacity">
            <img
              src="/logo-icon.png"
              alt="TrackApply"
              className="w-6 h-6 grayscale"
            />
            <span className="font-display text-base font-bold text-slate-300">
              TrackApply
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-sm text-slate-500">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-indigo-400 transition-colors"
            >
              <GitHubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>
            <span className="hidden sm:inline text-slate-800">•</span>
            <a
              href="mailto:contato@codara.tech"
              className="hover:text-indigo-400 transition-colors"
            >
              contato@codara.tech
            </a>
            <span className="hidden sm:inline text-slate-800">•</span>
            <Link
              to="/privacy"
              className="hover:text-indigo-400 transition-colors"
            >
              Política de Privacidade
            </Link>
            <span className="hidden sm:inline text-slate-800">•</span>
            <span>
              &copy; {new Date().getFullYear()} TrackApply. Todos os direitos
              reservados.
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
