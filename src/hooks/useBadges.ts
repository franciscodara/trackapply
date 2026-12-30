import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { UserBadge } from '../types/database'

export const BADGES_QUERY_KEY = ['user-badges']

/** Selos do usuário atual; `active` considera apenas os não vencidos. */
export function useBadges() {
  const { user } = useAuth()

  const query = useQuery({
    queryKey: [...BADGES_QUERY_KEY, user?.id],
    enabled: !!user,
    staleTime: 1000 * 60,
    queryFn: async (): Promise<UserBadge[]> => {
      if (!user) return []
      const { data, error } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', user.id)

      if (error) {
        console.error('[useBadges] Erro ao buscar selos:', error)
        return []
      }
      return (data ?? []) as UserBadge[]
    },
  })

  const now = Date.now()
  const badges = query.data ?? []
  const active = badges.filter((b) => new Date(b.expires_at).getTime() > now)

  return {
    badges,
    active,
    isLoading: query.isLoading,
  }
}
