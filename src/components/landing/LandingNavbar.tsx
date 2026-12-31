import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ArrowRight } from 'lucide-react'
import { GitHubIcon, GITHUB_REPO_URL } from '../common/GitHubIcon'

const NAV_LINKS = [
  { href: '#recursos', label: 'Recursos' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#apoiar', label: 'Apoiar' },
]

export const LandingNavbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    let rafId = 0

    const update = () => {
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      setScrolled(scrollTop > 24)
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0)
      rafId = 0
    }

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/[0.08] shadow-lg shadow-black/25'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#"
          className="flex items-center gap-2.5 group shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/logo-icon.png"
            alt="TrackApply"
            className="w-8 h-8 transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-lg font-bold text-white tracking-tight">
            TrackApply
          </span>
        </a>

        {/* Desktop Anchor Navigation */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              {item.label}
            </a>
          ))}
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Repositório do TrackApply no GitHub"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            <GitHubIcon className="w-4 h-4" />
            <span>GitHub</span>
          </a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/auth"
            className="text-sm font-medium text-slate-300 hover:text-white px-2.5 py-2 transition-colors"
          >
            Entrar
          </Link>
          <Link
            to="/auth"
            className="lp-shimmer-sweep hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md shadow-indigo-500/20 transition-all"
          >
            <span>Criar conta grátis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/80 border border-white/[0.08] text-slate-300 hover:text-white"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden px-4 pb-5 pt-2 border-t border-white/[0.06] bg-slate-950/95 backdrop-blur-xl space-y-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.06] transition-colors"
            >
              {item.label}
            </a>
          ))}
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.06] transition-colors"
          >
            <GitHubIcon className="w-4 h-4" />
            <span>GitHub</span>
          </a>
          <Link
            to="/auth"
            onClick={() => setMobileOpen(false)}
            className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
          >
            <span>Criar conta grátis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Scroll progress hairline */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className="h-full w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </header>
  )
}
