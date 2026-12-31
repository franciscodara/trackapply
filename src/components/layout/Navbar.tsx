import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useUIStore } from '../../store/useUIStore'
import { OnboardingTour } from '../onboarding/OnboardingTour'
import { ContactModal } from '../common/ContactModal'

import { useAuth } from '../../context/AuthContext'
import { Sparkles, User as UserIcon, BarChart3, Settings, Kanban, Globe, LogOut, Heart } from 'lucide-react'
import { GitHubIcon, GITHUB_REPO_URL } from '../common/GitHubIcon'

const ONBOARDING_KEY = 'trackapply_has_seen_onboarding'

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const setIsStageSettingsOpen = useUIStore((state) => state.setIsStageSettingsOpen)
  const toggleAnalytics = useUIStore((state) => state.toggleAnalytics)
  const isContactModalOpen = useUIStore((state) => state.isContactModalOpen)
  const setIsContactModalOpen = useUIStore((state) => state.setIsContactModalOpen)


  const [isTourOpen, setIsTourOpen] = useState(false)

  // Fire tour automatically on first access (after auth)
  useEffect(() => {
    if (!user) return
    const hasSeen = localStorage.getItem(ONBOARDING_KEY)
    if (!hasSeen) {
      // Slight delay so the Kanban board has time to render target elements
      const t = setTimeout(() => setIsTourOpen(true), 600)
      return () => clearTimeout(t)
    }
  }, [user])

  const handleOpenTour = () => setIsTourOpen(true)

  const handleCloseTour = () => {
    setIsTourOpen(false)
    localStorage.setItem(ONBOARDING_KEY, 'true')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link to="/board" className="flex items-center group py-1">
              <img
                src="/logo-horizontal.png"
                alt="TrackApply Kanban"
                className="h-[60px] w-auto object-contain transition-transform group-hover:scale-105 drop-shadow-[0_0_15px_rgba(139,92,246,0.4)]"
              />
            </Link>

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-1.5 ml-4">
              <Link
                to="/board"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  isActive('/board')
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Kanban className="w-4 h-4" />
                Board
              </Link>

              <Link
                id="navbar-profile-link"
                to="/profile"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  isActive('/profile')
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                Perfil &amp; Skills
              </Link>

              <button
                type="button"
                onClick={toggleAnalytics}
                className="px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 text-slate-400 hover:text-indigo-300 hover:bg-slate-900 transition-colors"
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </button>

              <Link
                to="/apoiar"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  isActive('/apoiar')
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Heart className="w-4 h-4 text-rose-400" />
                Apoiar
              </Link>

              <Link
                to="/extension-auth"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  isActive('/extension-auth')
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Globe className="w-4 h-4 text-emerald-400" />
                Extensão Chrome
              </Link>
            </nav>
          </div>

          {/* Right action buttons */}
          <div className="flex items-center gap-3">
            {/* "Como Usar" button — triggers / re-triggers the onboarding tour */}
            <button
              id="navbar-how-to-use-btn"
              type="button"
              onClick={handleOpenTour}
              className="group flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600/20 to-indigo-600/20 hover:from-violet-600/35 hover:to-indigo-600/35 border border-violet-500/30 hover:border-violet-400/50 text-violet-300 hover:text-violet-200 text-sm font-medium transition-all shadow-sm hover:shadow-violet-900/30"
              title="Abrir guia de onboarding"
            >
              <Sparkles className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Como Usar</span>
            </button>

            <button
              id="navbar-columns-btn"
              type="button"
              onClick={() => setIsStageSettingsOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white text-sm font-medium flex items-center gap-2 transition-all shadow-sm"
            >
              <Settings className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Colunas</span>
            </button>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Ver repositório no GitHub"
              aria-label="Ver repositório do TrackApply no GitHub"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 text-slate-300 hover:text-white transition-all shadow-sm"
            >
              <GitHubIcon className="w-4 h-4" />
            </a>

            {user && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <span className="text-xs text-slate-400 hidden lg:inline truncate max-w-[150px]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/30 transition-all"
                  title="Sair"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Onboarding Tour — rendered as portal-like sibling outside the header */}
      <OnboardingTour isOpen={isTourOpen} onClose={handleCloseTour} />

      {/* Contact Modal */}
      <ContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </>
  )
}
