import React, { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Grab,
  Layers,
  MousePointerClick,
  Puzzle,
  Rocket,
  Sparkles,
  Star,
  User,
  X,
  Zap,
} from 'lucide-react'
import {
  CHROME_DOWNLOAD_URL,
  CHROME_STORE_URL,
  EDGE_ADDONS_URL,
  EDGE_DOWNLOAD_URL,
  isChrome,
  isEdge,
  isSupportedBrowser,
} from '../../utils/browserDetection'
import { getIconForStage } from '../../utils/stageUtils'
import { useStages } from '../../hooks/useStages'
import type { Stage } from '../../types/database'

// ─── Types ────────────────────────────────────────────────────────────────────

interface SpotlightRect {
  top: number
  left: number
  width: number
  height: number
}

interface TourStep {
  id: number
  /** ID of the DOM element to spotlight, or null for a centred modal */
  targetId: string | null
  title: string
  icon: React.ReactNode
  render: (ctx: StepContext) => React.ReactNode
}

interface StepContext {
  /** 0-based step index */
  step: number
  total: number
  next: () => void
  prev: () => void
  close: () => void
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface OnboardingTourProps {
  isOpen: boolean
  onClose: () => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TOTAL_STEPS = 7

function getRect(id: string): SpotlightRect | null {
  const el = document.getElementById(id)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { top: r.top, left: r.left, width: r.width, height: r.height }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const BrowserBadge: React.FC = () => {
  if (isEdge) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
        Microsoft Edge detectado ✓
      </span>
    )
  }
  if (isChrome) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        Google Chrome detectado ✓
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold">
      <Download className="w-3.5 h-3.5 text-amber-400" />
      Navegador não suportado
    </span>
  )
}

// ─── Tour Steps Definition ────────────────────────────────────────────────────

function buildSteps(stages: Stage[]): TourStep[] {
  return [
    // ── Step 1: Welcome & Browser Check ──────────────────────────────────────
    {
      id: 1,
      targetId: null,
      title: 'Bem-vindo ao TrackApply! 🌐',
      icon: <Rocket className="w-6 h-6 text-violet-400" />,
      render: ({ next }) => (
        <div className="space-y-5">
          <p className="text-slate-300 text-sm leading-relaxed">
            O <strong className="text-white">TrackApply</strong> é o seu Kanban inteligente
            para organizar candidaturas de emprego, capturar vagas do LinkedIn com 1 clique
            e acompanhar cada etapa do processo seletivo.
          </p>

          {/* Browser status */}
          <div className="rounded-xl bg-slate-900/70 border border-slate-700/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Seu Navegador
              </span>
              <BrowserBadge />
            </div>

            {isSupportedBrowser ? (
              <p className="text-sm text-slate-400 leading-relaxed">
                Ótimo! Você já está usando um navegador compatível com a extensão do
                TrackApply. Você pode instalar a extensão no próximo passo.
              </p>
            ) : (
              <>
                <p className="text-sm text-amber-300 leading-relaxed">
                  O recurso de <strong>captura em 1 clique</strong> funciona via extensão
                  oficial disponível apenas para{' '}
                  <strong className="text-white">Google Chrome</strong> e{' '}
                  <strong className="text-white">Microsoft Edge</strong>.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <a
                    href={CHROME_DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium transition-all hover:border-emerald-500/50 group"
                  >
                    <Globe className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                    Baixar Chrome
                    <ExternalLink className="w-3 h-3 text-slate-500 ml-auto" />
                  </a>
                  <a
                    href={EDGE_DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium transition-all hover:border-blue-500/50 group"
                  >
                    <Zap className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                    Baixar Edge
                    <ExternalLink className="w-3 h-3 text-slate-500 ml-auto" />
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={next}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-900/30 hover:shadow-violet-800/40 hover:-translate-y-0.5"
            >
              Começar o Tour
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ),
    },

    // ── Step 2: Install Extension ─────────────────────────────────────────────
    {
      id: 2,
      targetId: null,
      title: 'Passo 1: Instale a Extensão Oficial 🧩',
      icon: <Puzzle className="w-6 h-6 text-indigo-400" />,
      render: ({ next, prev }) => (
        <div className="space-y-5">
          <p className="text-slate-300 text-sm leading-relaxed">
            A extensão é a mágica do TrackApply. Ela lê a página de vagas ou perfis do
            LinkedIn e envia tudo para o seu Kanban em <strong className="text-white">
            um único clique</strong>, sem digitar nada.
          </p>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Instale na sua loja
            </p>
            <a
              href={CHROME_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-sm font-medium transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white text-sm">Chrome Web Store</div>
                <div className="text-slate-500 text-xs truncate">
                  chromewebstore.google.com
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors shrink-0" />
            </a>

            <a
              href={EDGE_ADDONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-blue-500/50 text-slate-200 text-sm font-medium transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-500/20 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white text-sm">Edge Add-ons</div>
                <div className="text-slate-500 text-xs truncate">
                  microsoftedge.microsoft.com/addons
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors shrink-0" />
            </a>
          </div>

          <p className="text-xs text-slate-500 italic leading-relaxed">
            Após instalar, clique no ícone 🧩 da extensão e faça login com a sua conta
            TrackApply para ativar a captura.
          </p>
          <StepNavButtons onPrev={prev} onNext={next} />
        </div>
      ),
    },

    // ── Step 3: Capturing Jobs ────────────────────────────────────────────────
    {
      id: 3,
      targetId: null,
      title: 'Passo 2: Capturando Vagas no LinkedIn 🎯',
      icon: <MousePointerClick className="w-6 h-6 text-sky-400" />,
      render: ({ next, prev }) => (
        <div className="space-y-5">
          <p className="text-slate-300 text-sm leading-relaxed">
            Com a extensão instalada, navegue até qualquer vaga ou perfil no LinkedIn e
            clique no ícone do <strong className="text-white">TrackApply</strong> na barra
            do navegador.
          </p>

          {/* Demo card */}
          <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 overflow-hidden">
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-3 py-2 flex items-center gap-2 border-b border-slate-700/60">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <div className="flex-1 mx-2 bg-slate-800 rounded-md px-2 py-0.5 text-slate-500 text-xs truncate">
                linkedin.com/jobs/view/123456789
              </div>
              <div className="w-5 h-5 rounded-md bg-indigo-600 flex items-center justify-center shrink-0">
                <Puzzle className="w-3 h-3 text-white" />
              </div>
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-white font-semibold text-sm">Desenvolvedor Front-end Sênior</p>
                  <p className="text-slate-400 text-xs">ACME Corp • São Paulo, SP • Remoto</p>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
                  ✓ Capturado!
                </span>
              </div>
              <div className="flex flex-wrap gap-1 pt-1">
                {['React', 'TypeScript', 'Node.js'].map((s) => (
                  <span
                    key={s}
                    className="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400 text-xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <ul className="space-y-1.5 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              Funciona em páginas de vagas <code className="text-xs bg-slate-800 px-1 rounded">/jobs/</code>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              Funciona em perfis de recrutadores <code className="text-xs bg-slate-800 px-1 rounded">/in/</code>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              Captura título, empresa, localização, descrição e skills automaticamente
            </li>
          </ul>

          {/* LinkedIn CTA */}
          <a
            href="https://www.linkedin.com/jobs/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 w-full px-4 py-3 rounded-xl bg-[#0077B5]/15 hover:bg-[#0077B5]/25 border border-[#0077B5]/30 hover:border-[#0077B5]/60 text-[#5ab3e0] hover:text-white text-sm font-semibold transition-all group"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            Abrir LinkedIn Jobs e capturar vagas agora
            <ExternalLink className="w-3.5 h-3.5 ml-auto opacity-60 group-hover:opacity-100 transition-opacity" />
          </a>

          <StepNavButtons onPrev={prev} onNext={next} />
        </div>
      ),

    },

    // ── Step 4: Kanban Columns ────────────────────────────────────────────────
    {
      id: 4,
      targetId: 'navbar-columns-btn',
      title: 'Passo 3: Conheça suas Colunas 📋',
      icon: <Layers className="w-6 h-6 text-violet-400" />,
      render: ({ next, prev }) => (
        <div className="space-y-4">
          <p className="text-slate-300 text-sm leading-relaxed">
            Seu Kanban é organizado em <strong className="text-white">colunas de etapa</strong>.
            Cada coluna representa um momento do seu processo seletivo.
          </p>

          <div className="grid grid-cols-2 gap-2">
            {(() => {
              const displayStages = stages.length > 0 
                ? stages.slice(0, 4) 
                : [
                    { id: '1', name: 'Lista de Desejos' },
                    { id: '2', name: 'Candidatado' },
                    { id: '3', name: 'Entrevista' },
                    { id: '4', name: 'Oferta' }
                  ] as Stage[]
                  
              const colors = ['bg-slate-700', 'bg-indigo-600/70', 'bg-violet-600/70', 'bg-emerald-600/70']
              
              return displayStages.map((stage, i) => (
                <div
                  key={stage.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/60"
                >
                  <div className={`w-2 h-6 rounded-full ${colors[i % colors.length]}`} />
                  <span className="text-xs text-slate-300 font-medium leading-tight">
                    {getIconForStage(stage.name)} {stage.name}
                  </span>
                </div>
              ))
            })()}
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-900/20 border border-indigo-500/25">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-sm text-indigo-200 leading-relaxed">
              Clique no botão <strong className="text-white">"Colunas"</strong> (destacado
              acima ↑) para adicionar, reordenar ou renomear etapas do seu processo.
            </p>
          </div>

          <StepNavButtons onPrev={prev} onNext={next} />
        </div>
      ),
    },

    // ── Step 5: Cards, Drag & Drop ────────────────────────────────────────────
    {
      id: 5,
      targetId: 'kanban-first-card',
      title: 'Passo 4: Cards, Drag & Drop e Detalhes 🖱️',
      icon: <Grab className="w-6 h-6 text-sky-400" />,
      render: ({ next, prev }) => (
        <div className="space-y-4">
          <p className="text-slate-300 text-sm leading-relaxed">
            Cada vaga capturada se torna um <strong className="text-white">card</strong> no
            seu Kanban. Você pode:
          </p>

          <ul className="space-y-2.5">
            {[
              {
                icon: <Grab className="w-4 h-4 text-sky-400 shrink-0" />,
                text: (
                  <>
                    <strong className="text-white">Arrastar e soltar</strong> cards entre
                    colunas para atualizar a etapa automaticamente
                  </>
                ),
              },
              {
                icon: <MousePointerClick className="w-4 h-4 text-violet-400 shrink-0" />,
                text: (
                  <>
                    <strong className="text-white">Clicar no card</strong> para abrir o
                    painel de detalhes com notas, histórico e skills da vaga
                  </>
                ),
              },
              {
                icon: <Star className="w-4 h-4 text-amber-400 shrink-0" />,
                text: (
                  <>
                    Ver o <strong className="text-white">Match %</strong> de compatibilidade
                    calculado pela IA com base nas suas skills
                  </>
                ),
              },
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-400">
                {item.icon}
                <span className="leading-relaxed">{item.text}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-900/20 border border-sky-500/25">
            <Grab className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <p className="text-sm text-sky-200 leading-relaxed">
              O card destacado acima é o seu ponto de partida. Tente arrastá-lo para outra
              coluna!
            </p>
          </div>

          <StepNavButtons onPrev={prev} onNext={next} />
        </div>
      ),
    },

    // ── Step 6: Profile & Skills ──────────────────────────────────────────────
    {
      id: 6,
      targetId: 'navbar-profile-link',
      title: 'Passo 5: Perfil & Match de Skills 🧠',
      icon: <User className="w-6 h-6 text-emerald-400" />,
      render: ({ next, prev }) => (
        <div className="space-y-4">
          <p className="text-slate-300 text-sm leading-relaxed">
            Cadastre suas <strong className="text-white">competências técnicas e
            comportamentais</strong> na aba Perfil & Skills (destacada acima ↑).
          </p>

          <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Suas Skills
              </span>
              <span className="text-xs text-emerald-400">+12 adicionadas</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['React', 'TypeScript', 'Node.js', 'AWS', 'PostgreSQL', 'Docker'].map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 text-xs font-medium"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                  style={{ width: '78%' }}
                />
              </div>
              <span className="text-sm font-bold text-emerald-400 shrink-0">78% Match</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            O <strong className="text-slate-400">Match %</strong> aparece em cada card do
            Kanban, mostrando o quanto você se encaixa naquela vaga automaticamente.
          </p>

          <StepNavButtons onPrev={prev} onNext={next} />
        </div>
      ),
    },

    // ── Step 7: Conclusion ────────────────────────────────────────────────────
    {
      id: 7,
      targetId: null,
      title: 'Tudo Pronto para Voar! 🚀',
      icon: <Rocket className="w-6 h-6 text-violet-400" />,
      render: ({ prev, close }) => (
        <div className="space-y-5">
          {/* Trophy visual */}
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-600/30 to-indigo-600/30 border border-violet-500/30 flex items-center justify-center">
                <Rocket className="w-10 h-10 text-violet-400" />
              </div>
              <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-white font-bold text-lg">Parabéns! 🎉</h3>
              <p className="text-slate-400 text-sm">
                Você está pronto para organizar sua busca de emprego.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              { icon: '🌐', text: 'Instale a extensão e conecte sua conta' },
              { icon: '⚡', text: 'Capture vagas do LinkedIn em 1 clique' },
              { icon: '🎯', text: 'Acompanhe cada etapa no Kanban' },
              { icon: '🧠', text: 'Veja seu Match % com cada vaga' },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800"
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm text-slate-300">{item.text}</span>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-violet-900/20 border border-violet-500/25">
            <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <p className="text-sm text-violet-200 leading-relaxed">
              Você pode rever este guia a qualquer momento clicando no botão{' '}
              <strong className="text-white">✨ Como Usar</strong> na barra superior.
            </p>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={prev}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm font-medium transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>
            <button
              type="button"
              onClick={close}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-bold transition-all shadow-lg shadow-violet-900/30 hover:shadow-violet-800/40 hover:-translate-y-0.5"
            >
              <Rocket className="w-4 h-4" />
              Começar a usar!
            </button>
          </div>
        </div>
      ),
    },
  ]
}

// ─── Shared Navigation Buttons ────────────────────────────────────────────────

const StepNavButtons: React.FC<{
  onPrev: () => void
  onNext: () => void
  nextLabel?: string
}> = ({ onPrev, onNext, nextLabel = 'Próximo' }) => (
  <div className="flex gap-3 pt-1">
    <button
      type="button"
      onClick={onPrev}
      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm font-medium transition-all"
    >
      <ArrowLeft className="w-4 h-4" />
      Anterior
    </button>
    <button
      type="button"
      onClick={onNext}
      className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-900/30 hover:shadow-violet-800/40 hover:-translate-y-0.5"
    >
      {nextLabel}
      <ArrowRight className="w-4 h-4" />
    </button>
  </div>
)

// ─── Spotlight Overlay ────────────────────────────────────────────────────────

const SpotlightOverlay: React.FC<{ rect: SpotlightRect | null }> = ({ rect }) => {
  const PAD = 8

  return (
    <div
      className="fixed inset-0 z-[9998] pointer-events-none"
      style={{
        background: rect
          ? `radial-gradient(
              ellipse ${rect.width + PAD * 6}px ${rect.height + PAD * 6}px
              at ${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px,
              transparent 40%,
              rgba(2, 6, 23, 0.85) 100%
            )`
          : 'rgba(2, 6, 23, 0.75)',
        animation: 'tour-overlay-in 0.3s ease forwards',
      }}
    />
  )
}

// ─── Popover ──────────────────────────────────────────────────────────────────

interface PopoverProps {
  step: TourStep
  stepIndex: number
  totalSteps: number
  rect: SpotlightRect | null
  onNext: () => void
  onPrev: () => void
  onClose: () => void
}

const POPOVER_WIDTH = 400
// Horizontal margin on each side (desktop); mobile uses vw - H_MARGIN*2
const H_MARGIN = 16
// Reserve bottom space for macOS Dock / mobile browser nav bar
const BOTTOM_SAFE = 100
// Top margin — space below browser chrome (address bar, etc.)
const TOP_SAFE = 16

function computePopoverStyle(
  rect: SpotlightRect | null
): React.CSSProperties {
  const vw = window.innerWidth
  const vh = window.innerHeight

  // On mobile (< 600px), use almost full width; otherwise cap at POPOVER_WIDTH
  const isMobile = vw < 600
  const popoverW = isMobile
    ? vw - H_MARGIN * 2               // full width minus margin on each side
    : Math.min(POPOVER_WIDTH, vw - H_MARGIN * 2)

  // Horizontal center — computed in pixels to avoid transform conflict with
  // the CSS animation (which also uses `transform: translateY`).
  const centredLeft = Math.round((vw - popoverW) / 2)

  if (!rect) {
    // Centered modal: place in the upper third of the usable viewport
    // so content and buttons stay visible above mobile nav bars.
    const topOffset = isMobile
      ? Math.max(TOP_SAFE + 48, Math.round(vh * 0.10))   // closer to top on phone
      : Math.max(TOP_SAFE + 60, Math.round(vh * 0.18))   // upper-third on desktop

    return {
      position: 'fixed',
      top: topOffset,
      left: centredLeft,
      width: popoverW,
    }
  }

  // Spotlight step: try to place below the target, then above, then centred
  const PAD = 12
  const maxPopoverH = vh - BOTTOM_SAFE - TOP_SAFE - PAD * 2

  let top: number

  if (rect.top + rect.height + PAD + maxPopoverH < vh - BOTTOM_SAFE) {
    // Enough room below the target
    top = rect.top + rect.height + PAD
  } else if (rect.top - PAD - maxPopoverH > TOP_SAFE) {
    // Enough room above the target
    top = rect.top - PAD - Math.min(maxPopoverH, 480)
  } else {
    // Fall back: pin near top with safe margin
    top = TOP_SAFE + (isMobile ? 48 : 60)
  }

  // Horizontal: try to centre under/above the target, clamped to viewport
  let left = rect.left + rect.width / 2 - popoverW / 2
  left = Math.max(H_MARGIN, Math.min(left, vw - popoverW - H_MARGIN))

  return {
    position: 'fixed',
    top,
    left,
    width: popoverW,
  }
}


const TourPopover: React.FC<PopoverProps> = ({
  step,
  stepIndex,
  totalSteps,
  rect,
  onNext,
  onPrev,
  onClose,
}) => {
  const style = computePopoverStyle(rect)

  const ctx: StepContext = {
    step: stepIndex,
    total: totalSteps,
    next: onNext,
    prev: onPrev,
    close: onClose,
  }

  return (
    <div
      className="tour-modal-enter z-[9999] rounded-2xl border border-slate-700/80 bg-slate-950/95 backdrop-blur-xl shadow-2xl shadow-black/60 overflow-hidden"
      style={style}
    >
      {/* Header */}
      <div className="relative px-5 pt-5 pb-4 border-b border-slate-800/80">
        {/* Step progress dots */}
        <div className="flex items-center gap-1.5 mb-3">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === stepIndex
                  ? 'w-6 bg-gradient-to-r from-violet-500 to-indigo-500'
                  : i < stepIndex
                  ? 'w-3 bg-indigo-600/70'
                  : 'w-3 bg-slate-700'
              }`}
            />
          ))}
          <span className="ml-auto text-xs text-slate-500 font-mono shrink-0 mr-10">
            {stepIndex + 1}/{totalSteps}
          </span>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/60 flex items-center justify-center shrink-0">
            {step.icon}
          </div>
          <h2 className="text-white font-bold text-base leading-tight pt-1 flex-1">
            {step.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-all"
          aria-label="Fechar tour"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body — scrollable so content never overflows off-screen */}
      <div
        className="px-5 py-4 overflow-y-auto"
        style={{ maxHeight: `calc(100vh - ${TOP_SAFE + BOTTOM_SAFE + 110}px)` }}
      >
        {step.render(ctx)}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  isOpen,
  onClose,
}) => {
  const { data: stages = [] } = useStages()
  const [currentStep, setCurrentStep] = useState(0)
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null)
  const [key, setKey] = useState(0) // forces re-mount of popover for animation
  const steps = React.useMemo(() => buildSteps(stages), [stages])

  const activeStep = steps[currentStep]

  // Compute spotlight rect whenever step changes
  useEffect(() => {
    if (!isOpen) return

    const computeRect = () => {
      if (!activeStep.targetId) {
        setSpotlightRect(null)
        return
      }
      const r = getRect(activeStep.targetId)
      setSpotlightRect(r)

      if (r && activeStep.targetId) {
        const el = document.getElementById(activeStep.targetId)
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
      }
    }

    // Small delay to allow layout/scroll to settle
    const t = setTimeout(computeRect, 80)
    return () => clearTimeout(t)
  }, [isOpen, currentStep, activeStep.targetId])

  // Apply spotlight ring class to target element
  useEffect(() => {
    if (!isOpen || !activeStep.targetId) return
    const el = document.getElementById(activeStep.targetId)
    if (!el) return
    el.classList.add('tour-spotlight-ring')
    return () => el.classList.remove('tour-spotlight-ring')
  }, [isOpen, currentStep, activeStep.targetId])

  // Lock body scroll while tour is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Reset to step 0 when reopened
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0)
      setKey((k) => k + 1)
    }
  }, [isOpen])

  const handleNext = useCallback(() => {
    if (currentStep < TOTAL_STEPS - 1) {
      setCurrentStep((s) => s + 1)
      setKey((k) => k + 1)
    }
  }, [currentStep])

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1)
      setKey((k) => k + 1)
    }
  }, [currentStep])

  const handleClose = useCallback(() => {
    onClose()
    setCurrentStep(0)
  }, [onClose])

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <SpotlightOverlay rect={spotlightRect} />

      {/* Popover — key forces re-mount on step change for animation */}
      <TourPopover
        key={key}
        step={activeStep}
        stepIndex={currentStep}
        totalSteps={TOTAL_STEPS}
        rect={spotlightRect}
        onNext={handleNext}
        onPrev={handlePrev}
        onClose={handleClose}
      />
    </>
  )
}
