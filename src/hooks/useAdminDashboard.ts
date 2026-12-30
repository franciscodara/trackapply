import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { BadgeType } from '../lib/badges'

export type AdminUserFilter =
  | 'all'
  | 'donors'
  | 'with_apps'
  | 'active_7d'
  | 'inactive_30d'
  | 'admins'

export type AdminUserSortField =
  | 'name'
  | 'created_at'
  | 'last_sign_in_at'
  | 'total_applications'
  | 'applied_applications'
  | 'total_donated_cents'

export type AdminSortDir = 'asc' | 'desc'

export interface AdminUsersQueryParams {
  search: string
  filter: AdminUserFilter
  sortBy: AdminUserSortField
  sortDir: AdminSortDir
  page: number
  pageSize: number
}

export interface AdminRecentDonation {
  id: string
  user_id: string
  full_name: string | null
  email: string | null
  badge_type: BadgeType
  amount_cents: number
  currency: string
  status: 'paid' | 'refunded'
  paid_at: string
}

export interface AdminOverviewMetrics {
  total_users: number
  new_users_7d: number
  new_users_30d: number
  active_users_7d: number
  active_users_30d: number
  user_filter_counts: Record<AdminUserFilter, number>
  total_jobs: number
  jobs_7d: number
  jobs_by_source: {
    linkedin: number
    indeed: number
    manual: number
  }
  total_applications: number
  applied_applications: number
  applications_7d: number
  active_donors: number
  total_donated_cents: number
  donations_count: number
  badges_by_type: Record<BadgeType, number>
  total_messages: number
  recent_donations: AdminRecentDonation[]
}

export interface AdminUserRow {
  user_id: string
  full_name: string | null
  email: string | null
  is_admin: boolean
  created_at: string
  last_sign_in_at: string | null
  total_applications: number
  applied_applications: number
  active_badges: BadgeType[]
  total_donated_cents: number
}

export interface AdminUsersPageResult {
  rows: AdminUserRow[]
  totalCount: number
}

export interface AdminContactMessage {
  id: string
  message: string
  user_email: string | null
  created_at: string
  user_id: string
  sender_name: string
}

interface RawContactMessageRow {
  id: string
  message: string
  user_email: string | null
  created_at: string
  user_id: string
  profiles: { full_name: string | null } | { full_name: string | null }[] | null
}

const VALID_BADGES = new Set<string>([
  'bronze',
  'prata',
  'ouro',
  'diamante',
  'jedi',
])

function toBadgeArray(raw: unknown): BadgeType[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((item): item is BadgeType =>
    typeof item === 'string' && VALID_BADGES.has(item)
  )
}

export const ADMIN_OVERVIEW_QUERY_KEY = ['admin-overview-metrics'] as const
export const ADMIN_USERS_QUERY_KEY = ['admin-users'] as const
export const ADMIN_MESSAGES_QUERY_KEY = ['admin-contact-messages'] as const

export function useAdminOverviewMetrics() {
  return useQuery({
    queryKey: ADMIN_OVERVIEW_QUERY_KEY,
    queryFn: async (): Promise<AdminOverviewMetrics> => {
      const { data, error } = await supabase.rpc('admin_get_overview_metrics')
      if (error) throw error

      const raw = (data ?? {}) as Partial<AdminOverviewMetrics>
      const totalUsers = Number(raw.total_users ?? 0)
      const activeUsers7d = Number(raw.active_users_7d ?? 0)
      const rawCounts = raw.user_filter_counts

      return {
        total_users: totalUsers,
        new_users_7d: Number(raw.new_users_7d ?? 0),
        new_users_30d: Number(raw.new_users_30d ?? 0),
        active_users_7d: activeUsers7d,
        active_users_30d: Number(raw.active_users_30d ?? 0),
        user_filter_counts: {
          all: Number(rawCounts?.all ?? totalUsers),
          donors: Number(rawCounts?.donors ?? raw.active_donors ?? 0),
          with_apps: Number(rawCounts?.with_apps ?? 0),
          active_7d: Number(rawCounts?.active_7d ?? activeUsers7d),
          inactive_30d: Number(rawCounts?.inactive_30d ?? 0),
          admins: Number(rawCounts?.admins ?? 0),
        },
        total_jobs: Number(raw.total_jobs ?? 0),
        jobs_7d: Number(raw.jobs_7d ?? 0),
        jobs_by_source: {
          linkedin: Number(raw.jobs_by_source?.linkedin ?? 0),
          indeed: Number(raw.jobs_by_source?.indeed ?? 0),
          manual: Number(raw.jobs_by_source?.manual ?? 0),
        },
        total_applications: Number(raw.total_applications ?? 0),
        applied_applications: Number(raw.applied_applications ?? 0),
        applications_7d: Number(raw.applications_7d ?? 0),
        active_donors: Number(raw.active_donors ?? 0),
        total_donated_cents: Number(raw.total_donated_cents ?? 0),
        donations_count: Number(raw.donations_count ?? 0),
        badges_by_type: {
          bronze: Number(raw.badges_by_type?.bronze ?? 0),
          prata: Number(raw.badges_by_type?.prata ?? 0),
          ouro: Number(raw.badges_by_type?.ouro ?? 0),
          diamante: Number(raw.badges_by_type?.diamante ?? 0),
          jedi: Number(raw.badges_by_type?.jedi ?? 0),
        },
        total_messages: Number(raw.total_messages ?? 0),
        recent_donations: Array.isArray(raw.recent_donations)
          ? raw.recent_donations.map((d) => ({
              id: d.id,
              user_id: d.user_id,
              full_name: d.full_name ?? null,
              email: d.email ?? null,
              badge_type: VALID_BADGES.has(d.badge_type)
                ? d.badge_type
                : 'bronze',
              amount_cents: Number(d.amount_cents ?? 0),
              currency: d.currency ?? 'brl',
              status: d.status === 'refunded' ? 'refunded' : 'paid',
              paid_at: d.paid_at,
            }))
          : [],
      }
    },
  })
}

export function useAdminUsers(params: AdminUsersQueryParams) {
  return useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, params],
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<AdminUsersPageResult> => {
      const { data, error } = await supabase.rpc('admin_list_users', {
        p_search: params.search,
        p_filter: params.filter,
        p_sort_by: params.sortBy,
        p_sort_dir: params.sortDir,
        p_page: params.page,
        p_page_size: params.pageSize,
      })
      if (error) throw error

      const rawRows = (data ?? []) as Record<string, unknown>[]
      const rows: AdminUserRow[] = rawRows.map((row) => ({
        user_id: String(row.user_id),
        full_name: typeof row.full_name === 'string' ? row.full_name : null,
        email: typeof row.email === 'string' ? row.email : null,
        is_admin: Boolean(row.is_admin),
        created_at: String(row.created_at),
        last_sign_in_at:
          typeof row.last_sign_in_at === 'string' ? row.last_sign_in_at : null,
        total_applications: Number(row.total_applications ?? 0),
        applied_applications: Number(row.applied_applications ?? 0),
        active_badges: toBadgeArray(row.active_badges),
        total_donated_cents: Number(row.total_donated_cents ?? 0),
      }))

      const totalCount =
        rawRows.length > 0
          ? Number(rawRows[0].total_count ?? rows.length)
          : 0

      return { rows, totalCount }
    },
  })
}

export function useContactMessages() {
  return useQuery({
    queryKey: ADMIN_MESSAGES_QUERY_KEY,
    queryFn: async (): Promise<AdminContactMessage[]> => {
      const { data, error } = await supabase
        .from('contact_messages')
        .select(
          `
          id,
          message,
          user_email,
          created_at,
          user_id,
          profiles!inner(full_name)
        `
        )
        .order('created_at', { ascending: false })

      if (error) throw error

      const rows = (data ?? []) as RawContactMessageRow[]
      return rows.map((row) => {
        const profileObj = Array.isArray(row.profiles)
          ? row.profiles[0]
          : row.profiles
        return {
          id: row.id,
          message: row.message,
          user_email: row.user_email ?? null,
          created_at: row.created_at,
          user_id: row.user_id,
          sender_name: profileObj?.full_name?.trim() || 'Usuário',
        }
      })
    },
  })
}

export function useDeleteContactMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('contact_messages')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_MESSAGES_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ADMIN_OVERVIEW_QUERY_KEY })
    },
  })
}
