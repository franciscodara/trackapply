import React from 'react'
import { Search, Building2, MapPin, Calendar, X, Mail, ShieldCheck, Globe } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUIStore, type JobSourceFilter } from '../../store/useUIStore'
import { useProfile } from '../../hooks/useProfile'

export const KanbanFiltersBar: React.FC = () => {
  const { filters, setFilter, resetFilters, setIsContactModalOpen } = useUIStore()
  const { data: profile } = useProfile()

  const hasActiveFilters =
    Boolean(filters.keyword) ||
    Boolean(filters.company) ||
    Boolean(filters.location) ||
    filters.source !== 'all' ||
    Boolean(filters.dateRange.start) ||
    Boolean(filters.dateRange.end)

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border-b border-slate-800/60 py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
        {/* Keyword Filter */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => setFilter('keyword', e.target.value)}
            placeholder="Buscar vaga ou palavra-chave..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Company Filter */}
        <div className="relative w-44">
          <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.company}
            onChange={(e) => setFilter('company', e.target.value)}
            placeholder="Empresa..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Location Filter */}
        <div className="relative w-44">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.location}
            onChange={(e) => setFilter('location', e.target.value)}
            placeholder="Localização..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Source Filter */}
        <div className="relative w-40">
          <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={filters.source}
            onChange={(e) => setFilter('source', e.target.value as JobSourceFilter)}
            aria-label="Filtrar por origem"
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
          >
            <option value="all">Todas as origens</option>
            <option value="linkedin">LinkedIn</option>
            <option value="indeed">Indeed</option>
            <option value="manual">Manual</option>
          </select>
        </div>

        {/* Date start */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="date"
            value={filters.dateRange.start || ''}
            onChange={(e) =>
              setFilter('dateRange', {
                ...filters.dateRange,
                start: e.target.value || null,
              })
            }
            className="bg-transparent text-xs text-slate-300 focus:outline-none"
            title="Data inicial"
          />
          <span className="text-slate-500 text-xs">até</span>
          <input
            type="date"
            value={filters.dateRange.end || ''}
            onChange={(e) =>
              setFilter('dateRange', {
                ...filters.dateRange,
                end: e.target.value || null,
              })
            }
            className="bg-transparent text-xs text-slate-300 focus:outline-none"
            title="Data final"
          />
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/30 text-xs font-medium hover:bg-rose-500/20 transition-all"
          >
            <X className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        )}

        {/* Spacer to push right actions */}
        <div className="flex-1" />

        {/* Right Actions */}
        <div className="flex items-center gap-3 ml-auto">
          {profile?.is_admin && (
            <Link
              to="/admin"
              className="group flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 text-sm font-medium transition-all shadow-sm"
              title="Acessar Painel Admin"
            >
              <ShieldCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsContactModalOpen(true)}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-400 hover:text-white transition-all shadow-sm"
            title="Fale Conosco (Contato)"
          >
            <Mail className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
