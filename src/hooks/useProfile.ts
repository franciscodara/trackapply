import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Profile } from '../types/database'

export const PROFILE_QUERY_KEY = ['profile']

export function useProfile() {
  const { user } = useAuth()

  return useQuery({
    queryKey: [...PROFILE_QUERY_KEY, user?.id],
    enabled: !!user,
    staleTime: 1000 * 60 * 5, // 5 minutes
    queryFn: async (): Promise<Profile | null> => {
      if (!user) return null

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error('[useProfile] Error fetching profile:', error)
        return null
      }

      return data as Profile
    },
  })
}
