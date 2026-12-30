import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { ApplicationWithDetails, CreateManualJobPayload, Job, Stage } from '../types/database'
import { useAuth } from '../context/AuthContext'
import { useRealtimeApplications } from './useRealtimeApplications'

export { useRealtimeApplications } from './useRealtimeApplications'

export const APPLICATIONS_QUERY_KEY = ['applications']

export function useApplications() {
  const { user } = useAuth()
  useRealtimeApplications()

  return useQuery({
    queryKey: [...APPLICATIONS_QUERY_KEY, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<ApplicationWithDetails[]> => {
      if (!user) return []

      // Fetch applications joined with jobs and contacts
      const { data: appsData, error: appsError } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(*),
          contacts(*),
          notes:application_notes(*)
        `)
        .order('created_at', { ascending: false })

      if (appsError) throw appsError
      if (!appsData) return []

      // Fetch job_skills and match score for each job
      const appsWithDetails: ApplicationWithDetails[] = []

      for (const app of appsData) {
        // Fetch job skills
        const { data: jsData } = await supabase
          .from('job_skills')
          .select('id, skill_id, skill:skills(*)')
          .eq('job_id', app.job_id)

        const jobSkills = (jsData || [])
          .map((item: any) => item.skill)
          .filter(Boolean)

        // Calculate match score using Supabase RPC match_score(p_user_id, p_job_id)
        let matchScore: number | null = null
        try {
          const { data: score } = await supabase.rpc('match_score', {
            p_user_id: user.id,
            p_job_id: app.job_id,
          })
          matchScore = score
        } catch {
          matchScore = null
        }

        appsWithDetails.push({
          ...app,
          job: app.job as Job,
          jobSkills,
          matchScore,
        })
      }

      return appsWithDetails
    },
  })
}

export function useMoveApplication() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({
      applicationId,
      fromStageId,
      toStageId,
      stages,
      currentAppliedAt,
    }: {
      applicationId: string
      fromStageId: string
      toStageId: string
      stages: Stage[]
      currentAppliedAt: string | null
    }) => {
      const targetStage = stages.find((s) => s.id === toStageId)
      const isAppliedStage =
        targetStage && /aplicad/i.test(targetStage.name)

      const updatePayload: Record<string, any> = {
        stage_id: toStageId,
      }

      if (isAppliedStage && !currentAppliedAt) {
        updatePayload.applied_at = new Date().toISOString()
      }

      // Update application
      const { error: updateError } = await supabase
        .from('applications')
        .update(updatePayload)
        .eq('id', applicationId)

      if (updateError) throw updateError

      // Insert into stage_history
      const { error: historyError } = await supabase
        .from('stage_history')
        .insert({
          application_id: applicationId,
          from_stage_id: fromStageId,
          to_stage_id: toStageId,
        })

      if (historyError) throw historyError

      return { applicationId, toStageId, appliedAt: updatePayload.applied_at }
    },

    onMutate: async ({ applicationId, toStageId, stages, currentAppliedAt }) => {
      const queryKey = [...APPLICATIONS_QUERY_KEY, user?.id]
      await queryClient.cancelQueries({ queryKey })

      const previousApps = queryClient.getQueryData<ApplicationWithDetails[]>(queryKey)

      const targetStage = stages.find((s) => s.id === toStageId)
      const isAppliedStage = targetStage && /aplicad/i.test(targetStage.name)
      const newAppliedAt =
        isAppliedStage && !currentAppliedAt
          ? new Date().toISOString()
          : currentAppliedAt

      queryClient.setQueryData<ApplicationWithDetails[]>(queryKey, (old) => {
        if (!old) return []
        return old.map((app) =>
          app.id === applicationId
            ? {
                ...app,
                stage_id: toStageId,
                applied_at: newAppliedAt || app.applied_at,
              }
            : app
        )
      })

      return { previousApps }
    },

    onError: (_err, _variables, context) => {
      if (context?.previousApps) {
        queryClient.setQueryData(
          [...APPLICATIONS_QUERY_KEY, user?.id],
          context.previousApps
        )
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [...APPLICATIONS_QUERY_KEY, user?.id],
      })
    },
  })
}

export function useUpdateApplication() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({
      id,
      applied_at,
      description_override,
    }: {
      id: string
      applied_at?: string | null
      description_override?: string | null
    }) => {
      const updates: Record<string, any> = {}
      if (applied_at !== undefined) updates.applied_at = applied_at
      if (description_override !== undefined) {
        updates.description_override = description_override
      }

      const { data, error } = await supabase
        .from('applications')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...APPLICATIONS_QUERY_KEY, user?.id],
      })
    },
  })
}

export function useDeleteApplication() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('applications').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...APPLICATIONS_QUERY_KEY, user?.id],
      })
    },
  })
}

export function useCreateManualApplication() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (payload: CreateManualJobPayload) => {
      const { data: sessionData } = await supabase.auth.getSession()
      const token = sessionData.session?.access_token

      if (!token) throw new Error('Sessão expirada. Faça login novamente.')

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
      const response = await fetch(
        `${supabaseUrl}/functions/v1/create-manual-job`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || `Erro ao criar vaga (HTTP ${response.status})`)
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...APPLICATIONS_QUERY_KEY, user?.id],
      })
    },
  })
}
