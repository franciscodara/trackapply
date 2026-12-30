import React from 'react'
import { Award, Receipt } from 'lucide-react'
import type { AdminOverviewMetrics } from '../../hooks/useAdminDashboard'
import { BADGES, type BadgeType } from '../../lib/badges'
import { DonorBadge } from '../common/DonorBadge'

interface AdminDonationsAndBadgesProps {
  metrics: AdminOverviewMetrics | undefined
  isLoading: boolean
}

const BADGE_LIST: BadgeType[] = ['bronze', 'prata', 'ouro', 'diamante', 'jedi']

function formatBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

function formatDateTimeBR(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const AdminDonationsAndBadges: React.FC<AdminDonationsAndBadgesProps> = ({
  metrics,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
        <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-6 h-72" />
        <div className="lg:col-span-2 bg-slate-900/55 border border-white/[0.08] rounded-2xl p-6 h-72" />
      </div>
    )
  }

  if (!metrics) return null

  const totalBadges = BADGE_LIST.reduce(
    (sum, key) => sum + (metrics.badges_by_type[key] ?? 0),
    0
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Distribuição de Selos Ativos */}
      <div className="bg-slate-900/55 border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Selos Ativos
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {totalBadges} {totalBadges === 1 ? 'selo vigente' : 'selos vigentes'} entre{' '}
              {metrics.active_donors}{' '}
              {metrics.active_donors === 1 ? 'doador' : 'doadores'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {BADGE_LIST.map((badgeKey) => {
            const count = metrics.badges_by_type[badgeKey] ?? 0
            const pct = totalBadges > 0 ? Math.round((count / totalBadges) * 100) : 0
            const cfg = BADGES[badgeKey]

            return (
              <div key={badgeKey} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <DonorBadge
                    type={badgeKey}
                    className="!px-2.5 !py-0.5 !text-[11px]"
                  />
                  <span className="text-xs tabular-nums">
                    <strong className="text-white font-semibold">{count}</strong>{' '}
                    <span className="text-slate-500">({pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${cfg.text.replace(
                      'text-',
                      'bg-'
                    )}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Histórico Recente de Doações */}
      <div className="lg:col-span-2 bg-slate-900/55 border border-white/[0.08] rounded-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              Histórico Recente de Doações
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Últimas {metrics.recent_donations.length} movimentações registradas
            </p>
          </div>
        </div>

        {metrics.recent_donations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <Receipt className="w-10 h-10 text-slate-600 mb-3" />
            <p className="text-sm text-slate-300 font-medium">
              Nenhuma doação registrada ainda
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Quando usuários realizarem apoios via Stripe, eles aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/[0.08] bg-slate-950/40 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-5">Doador</th>
                  <th className="py-3 px-4">Selo</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {metrics.recent_donations.map((donation) => (
                  <tr
                    key={donation.id}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-5">
                      <div className="font-medium text-white truncate max-w-[200px]">
                        {donation.full_name?.trim() || 'Sem nome'}
                      </div>
                      <div className="text-xs text-slate-400 truncate max-w-[220px]">
                        {donation.email || 'E-mail indisponível'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <DonorBadge
                        type={donation.badge_type}
                        className="!px-2 !py-0.5 !text-[10px]"
                      />
                    </td>
                    <td className="py-3 px-4 font-semibold text-white tabular-nums">
                      {formatBRL(donation.amount_cents)}
                    </td>
                    <td className="py-3 px-4">
                      {donation.status === 'paid' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                          Pago
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-300 border border-rose-500/25">
                          Reembolsado
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right text-xs text-slate-400 tabular-nums">
                      {formatDateTimeBR(donation.paid_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
