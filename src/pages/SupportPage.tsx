import React, { useState } from 'react'
import { Heart, Check, Loader2, Sparkles } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { DonorBadge } from '../components/common/DonorBadge'
import { supabase } from '../lib/supabase'
import { useBadges } from '../hooks/useBadges'
import { BADGES, TIER_ORDER, JEDI_MIN_CENTS, BADGE_VALIDITY_MONTHS, type BadgeType } from '../lib/badges'

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR')

export const SupportPage: React.FC = () => {
  const { active } = useBadges()
  const [loading, setLoading] = useState<BadgeType | null>(null)
  const [error, setError] = useState('')
  const [jediValue, setJediValue] = useState('')

  const donate = async (badge: BadgeType, amountCents?: number) => {
    setError('')
    setLoading(badge)
    try {
      const { data, error: fnError } = await supabase.functions.invoke('create-checkout-session', {
        body: { badge_type: badge, amount_cents: amountCents },
      })
      if (fnError || !data?.url) {
        throw new Error(data?.error || fnError?.message || 'Não foi possível iniciar o pagamento.')
      }
      window.location.href = data.url
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado.')
      setLoading(null)
    }
  }

  const handleJedi = () => {
    const cents = Math.round(parseFloat(jediValue.replace(',', '.')) * 100)
    if (!Number.isFinite(cents) || cents < JEDI_MIN_CENTS) {
      setError(`Informe um valor de pelo menos R$ ${(JEDI_MIN_CENTS / 100).toFixed(2).replace('.', ',')}.`)
      return
    }
    donate('jedi', cents)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-12">
          <Heart className="w-8 h-8 text-rose-400 mx-auto mb-4" />
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Gostou? Ajude o TrackApply a continuar gratuito
          </h1>
          <p className="text-emerald-400 font-semibold mb-2">Acesso totalmente gratuito, sempre</p>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Todas as funcionalidades são de graça, para todo mundo, sem restrições. Se o TrackApply te ajudou, apoie com uma doação anual e receba um selo de doador no seu perfil (válido por {BADGE_VALIDITY_MONTHS} meses).
          </p>
        </div>

        {active.length > 0 && (
          <div className="mb-10 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-center space-y-2">
            <p className="text-sm text-slate-400">Seus selos ativos — obrigado pelo apoio! 💜</p>
            <div className="flex flex-wrap justify-center gap-3">
              {active.map((b) => (
                <span key={b.id} className="flex items-center gap-2 text-xs text-slate-400">
                  <DonorBadge type={b.badge_type} /> válido até {formatDate(b.expires_at)}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-500">Você pode renovar a qualquer momento: o novo prazo soma 12 meses ao vencimento atual.</p>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 text-center">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TIER_ORDER.map((id) => {
            const cfg = BADGES[id]
            const highlight = id === 'diamante'
            return (
              <div
                key={id}
                className={`relative p-7 rounded-3xl bg-slate-900 flex flex-col border ${
                  highlight ? 'border-2 border-indigo-500 shadow-xl shadow-indigo-500/10' : 'border-slate-800'
                }`}
              >
                {highlight && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    Melhor valor
                  </div>
                )}
                <h3 className={`text-lg font-semibold mb-2 ${cfg.text}`}>{cfg.name}</h3>
                <div className="mb-3 text-4xl font-bold text-white">{cfg.priceLabel}</div>
                <p className="text-xs text-slate-500 mb-5">
                  Doação única anual, sem cobrança automática. Selo válido por {BADGE_VALIDITY_MONTHS} meses.
                </p>
                <ul className="space-y-2 mb-6 text-xs text-slate-300 flex-1">
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Selo {cfg.name} no seu perfil</li>
                  <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Ajuda a manter o TrackApply gratuito</li>
                </ul>
                <button
                  id={`btn-donate-${id}`}
                  onClick={() => donate(id, cfg.amountCents)}
                  disabled={loading !== null}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 ${
                    highlight
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}
                >
                  {loading === id ? (<><Loader2 className="w-4 h-4 animate-spin" /> Redirecionando...</>) : 'Doar'}
                </button>
              </div>
            )
          })}
        </div>

        {/* Selo extra — valor livre */}
        <div className="mt-8 rounded-3xl border border-emerald-500/30 bg-slate-900 p-7 flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-emerald-400">{BADGES.jedi.name}</h3>
            </div>
            <p className="text-sm text-slate-400">
              Selo especial de valor livre: doe o quanto quiser (mínimo R$ 5,00). Pode ser combinado com os selos de faixa e também vale por {BADGE_VALIDITY_MONTHS} meses.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">R$</span>
              <input
                id="input-jedi-amount"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={jediValue}
                onChange={(e) => setJediValue(e.target.value)}
                className="w-32 pl-9 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              id="btn-donate-jedi"
              onClick={handleJedi}
              disabled={loading !== null}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-60 transition-all"
            >
              {loading === 'jedi' ? (<><Loader2 className="w-4 h-4 animate-spin" /> Redirecionando...</>) : 'Doar'}
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-8">
          Pagamento processado com segurança pelo Stripe. Doações não geram renovação automática.
        </p>
      </main>
    </div>
  )
}
