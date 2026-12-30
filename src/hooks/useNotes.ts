import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { ApplicationNote } from '../types/database'
import { useAuth } from '../context/AuthContext'
import { APPLICATIONS_QUERY_KEY } from './useApplications'

export function useCreateNote() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (
      note: Omit<ApplicationNote, 'id' | 'user_id' | 'created_at' | 'updated_at'>
    ) => {
      if (!user) throw new Error('Not authenticated')
      const { data, error } = await supabase
        .from('application_notes')
        .insert({
          ...note,
          user_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}

export function useUpdateNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: Partial<ApplicationNote> & { id: string }) => {
      const { data, error } = await supabase
        .from('application_notes')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('application_notes').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}
