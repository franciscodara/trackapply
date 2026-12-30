import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Loader2 } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BADGES_QUERY_KEY, useBadges } from '../hooks/useBadges'
import { DonorBadge } from '../components/common/DonorBadge'

/**
 * Retorno do Stripe Checkout. O selo é concedido pelo webhook; aqui re-consultamos
 * os selos por alguns segundos até o webhook processar.
 */
export const CheckoutSuccessPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { active } = useBadges()

  // Polling leve (a cada 2s, até 20s) enquanto o selo não aparece
  useQuery({
    queryKey: ['badge-poll'],
    refetchInterval: (q) => (q.state.dataUpdateCount >= 10 || active.length > 0 ? false : 2000),
    queryFn: async () => {
      await queryClient.invalidateQueries({ queryKey: BADGES_QUERY_KEY })
      return Date.now()
    },
  })

  useEffect(() => {
    const timer = setTimeout(() => navigate('/profile', { replace: true }), 8000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4">
      <div className="flex items-center gap-2.5 mb-12">
        <img src="/logo-icon.png" alt="TrackApply" className="w-8 h-8 object-contain" />
        <span className="text-sm font-semibold text-white">TrackApply</span>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10 flex flex-col items-center text-center max-w-sm w-full shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-6">
          <Heart className="w-8 h-8 text-rose-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Obrigado pela doação!</h1>
        <p className="text-sm text-slate-400 mb-6">
          Seu apoio ajuda a manter o TrackApply gratuito para todos.
        </p>

        {active.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {active.map((b) => <DonorBadge key={b.id} type={b.badge_type} />)}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Atribuindo seu selo...
          </div>
        )}

        <button
          onClick={() => navigate('/profile', { replace: true })}
          className="text-xs text-indigo-400 hover:text-indigo-300"
        >
          Ver meu perfil
        </button>
      </div>
    </div>
  )
}
