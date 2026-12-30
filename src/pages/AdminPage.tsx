import React, { useState } from 'react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import {
  Users,
  Award,
  Mail,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import {
  ADMIN_USERS_QUERY_KEY,
  useAdminOverviewMetrics,
  useContactMessages,
} from '../hooks/useAdminDashboard'
import { AdminKpiGrid } from '../components/admin/AdminKpiGrid'
import { AdminUsersTable } from '../components/admin/AdminUsersTable'
import { AdminDonationsAndBadges } from '../components/admin/AdminDonationsAndBadges'
import { AdminInboxSection } from '../components/admin/AdminInboxSection'

type AdminTab = 'users' | 'donations' | 'inbox'

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('users')
  const [usersRpcError, setUsersRpcError] = useState<Error | null>(null)
  const queryClient = useQueryClient()

  const {
    data: metrics,
    isLoading: metricsLoading,
    isFetching: metricsFetching,
    error: metricsError,
    refetch: refetchMetrics,
  } = useAdminOverviewMetrics()

  const {
    data: messages = [],
    isLoading: messagesLoading,
    isFetching: messagesFetching,
    refetch: refetchMessages,
  } = useContactMessages()

  const usersFetchingCount = useIsFetching({ queryKey: ADMIN_USERS_QUERY_KEY })
  const isRefreshing =
    metricsFetching || messagesFetching || usersFetchingCount > 0
  const rpcError = metricsError || usersRpcError

  const handleRefreshAll = () => {
    void Promise.all([
      refetchMetrics(),
      refetchMessages(),
      queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY }),
    ])
  }

  const tabs: Array<{
    id: AdminTab
    label: string
    icon: React.ReactNode
    count?: number
  }> = [
    {
      id: 'users',
      label: 'Usuários',
      icon: <Users className="w-4 h-4" />,
      count: metrics?.total_users,
    },
    {
      id: 'donations',
      label: 'Doações & Selos',
      icon: <Award className="w-4 h-4" />,
      count: metrics?.active_donors,
    },
    {
      id: 'inbox',
      label: 'Caixa de Entrada',
      icon: <Mail className="w-4 h-4" />,
      count: messages.length,
    },
  ]

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-indigo-500/15 border border-indigo-500/25 rounded-xl shrink-0">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Painel Administrativo
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Métricas de uso, gestão de usuários, apoios e mensagens do TrackApply.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-white/[0.1] text-sm font-medium text-slate-200 hover:text-white hover:border-white/[0.2] transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            Atualizar
          </button>
        </header>

        {/* RPC error banner */}
        {rpcError && (
          <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm space-y-1">
              <p className="font-semibold text-amber-200">
                Não foi possível carregar as métricas administrativas
              </p>
              <p className="text-amber-300/80 text-xs leading-relaxed">
                Confirme se a migration{' '}
                <code className="px-1.5 py-0.5 rounded bg-slate-950/60 border border-amber-500/20 text-amber-200">
                  supabase/migrations/20261230000002_admin_dashboard_rpcs.sql
                </code>{' '}
                atualizada foi executada no Supabase SQL Editor e se o seu usuário possui{' '}
                <code className="px-1.5 py-0.5 rounded bg-slate-950/60 border border-amber-500/20 text-amber-200">
                  is_admin = true
                </code>
                .
              </p>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <AdminKpiGrid metrics={metrics} isLoading={metricsLoading} />

        {/* Tabs Navigation (aligned with CardDetailModal) */}
        <section className="space-y-4">
          <nav
            aria-label="Seções do painel administrativo"
            className="flex items-center gap-1 border-b border-white/[0.08] overflow-x-auto no-scrollbar"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative shrink-0 py-3 px-4 text-sm font-semibold flex items-center gap-2 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-indigo-500 text-white'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : 'bg-slate-800/90 text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Tab content */}
          {activeTab === 'users' && (
            <AdminUsersTable
              filterCounts={metrics?.user_filter_counts}
              totalUsers={metrics?.total_users}
              onRpcError={setUsersRpcError}
            />
          )}

          {activeTab === 'donations' && (
            <AdminDonationsAndBadges
              metrics={metrics}
              isLoading={metricsLoading}
            />
          )}

          {activeTab === 'inbox' && (
            <AdminInboxSection
              messages={messages}
              isLoading={messagesLoading}
            />
          )}
        </section>
      </main>
    </div>
  )
}
