import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Stage } from '../types/database'
import { useAuth } from '../context/AuthContext'

export const STAGES_QUERY_KEY = ['stages']

export function useStages() {
  const { user } = useAuth()

  return useQuery({
    queryKey: [...STAGES_QUERY_KEY, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Stage[]> => {
      const { data, error } = await supabase
        .from('stages')
        .select('*')
        .order('order', { ascending: true })

      if (error) throw error
      return data || []
    },
  })
}

export function useCreateStage() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ name, order, is_terminal }: { name: string; order: number; is_terminal?: boolean }) => {
      if (!user) throw new Error('User not authenticated')
      const { data, error } = await supabase
        .from('stages')
        .insert({
          user_id: user.id,
          name,
          order,
          is_terminal: is_terminal ?? false,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAGES_QUERY_KEY })
    },
  })
}

export function useUpdateStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Stage> & { id: string }) => {
      const { data, error } = await supabase
        .from('stages')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAGES_QUERY_KEY })
    },
  })
}

export function useDeleteStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stages').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAGES_QUERY_KEY })
    },
  })
}

export function useReorderStages() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (stages: Pick<Stage, 'id' | 'order'>[]) => {
      for (const st of stages) {
        const { error } = await supabase
          .from('stages')
          .update({ order: st.order })
          .eq('id', st.id)
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAGES_QUERY_KEY })
    },
  })
}
