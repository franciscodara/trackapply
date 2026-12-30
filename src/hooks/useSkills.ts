import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Skill, UserSkill } from '../types/database'
import { useAuth } from '../context/AuthContext'
import { APPLICATIONS_QUERY_KEY } from './useApplications'

export interface MatchDetails {
  score: number | null
  matched: Skill[]
  missing: Skill[]
}

/**
 * Calcula o breakdown detalhado do match entre as skills da vaga e as do usuário.
 * Executa 100% client-side a partir dos dados já carregados — sem nova query.
 */
export function computeMatchDetails(
  jobSkills: Skill[],
  userSkills: UserSkill[]
): MatchDetails {
  if (jobSkills.length === 0) return { score: null, matched: [], missing: [] }

  const userSkillIds = new Set(userSkills.map((us) => us.skill_id))

  const matched: Skill[] = []
  const missing: Skill[] = []

  for (const skill of jobSkills) {
    if (userSkillIds.has(skill.id)) {
      matched.push(skill)
    } else {
      missing.push(skill)
    }
  }

  const score = Math.round((matched.length / jobSkills.length) * 100)
  return { score, matched, missing }
}

export const SKILLS_QUERY_KEY = ['skills']
export const USER_SKILLS_QUERY_KEY = ['user_skills']

export function useCatalogSkills() {
  return useQuery({
    queryKey: SKILLS_QUERY_KEY,
    queryFn: async (): Promise<Skill[]> => {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('name', { ascending: true })

      if (error) throw error
      return data || []
    },
  })
}

export function useCreateOrGetSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (rawName: string): Promise<Skill> => {
      const normalizedName = rawName.trim().toLowerCase()
      // First check if already exists
      const { data: existing } = await supabase
        .from('skills')
        .select('*')
        .ilike('name', normalizedName)
        .maybeSingle()

      if (existing) return existing

      // Otherwise insert
      const { data, error } = await supabase
        .from('skills')
        .insert({ name: normalizedName })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY })
    },
  })
}

// User Profile Skills
export function useUserSkills() {
  const { user } = useAuth()

  return useQuery({
    queryKey: [...USER_SKILLS_QUERY_KEY, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<UserSkill[]> => {
      if (!user) return []
      const { data, error } = await supabase
        .from('user_skills')
        .select('*, skill:skills(*)')
        .eq('user_id', user.id)

      if (error) throw error
      return data || []
    },
  })
}

export function useAddUserSkill() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (skillId: string) => {
      if (!user) throw new Error('Not authenticated')
      const { data, error } = await supabase
        .from('user_skills')
        .insert({
          user_id: user.id,
          skill_id: skillId,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_SKILLS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}

export function useRemoveUserSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userSkillId: string) => {
      const { error } = await supabase
        .from('user_skills')
        .delete()
        .eq('id', userSkillId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_SKILLS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}

export function useSyncUserSkillsBatch() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (skillNames: string[]): Promise<{ count: number }> => {
      if (!user) throw new Error('Usuário não autenticado')
      if (skillNames.length === 0) return { count: 0 }

      let synced = 0

      for (const rawName of skillNames) {
        try {
          const normalized = rawName.trim().toLowerCase()
          if (!normalized) continue

          // 1. Buscar skill existente no catálogo (case-insensitive)
          let { data: skill } = await supabase
            .from('skills')
            .select('id, name')
            .ilike('name', normalized)
            .maybeSingle()

          // 2. Se não existir, criar no catálogo
          if (!skill) {
            const { data: created, error: createError } = await supabase
              .from('skills')
              .insert({ name: normalized })
              .select('id, name')
              .maybeSingle()

            if (!createError && created) {
              skill = created
            } else {
              // Fallback: pode ter sido criada por concurrent request — busca novamente
              const { data: refetched } = await supabase
                .from('skills')
                .select('id, name')
                .ilike('name', normalized)
                .maybeSingle()
              skill = refetched
            }
          }

          // 3. Vincular ao perfil do usuário (upsert ignora duplicatas)
          if (skill?.id) {
            const { error: upsertError } = await supabase
              .from('user_skills')
              .upsert(
                { user_id: user.id, skill_id: skill.id },
                { onConflict: 'user_id,skill_id' }
              )
            if (!upsertError) synced++
          }
        } catch (err) {
          console.error('[useSyncUserSkillsBatch] erro ao sincronizar skill:', rawName, err)
        }
      }

      return { count: synced }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_SKILLS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}


// Job Skills
export function useAddJobSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ jobId, skillId }: { jobId: string; skillId: string }) => {
      const { data, error } = await supabase
        .from('job_skills')
        .insert({
          job_id: jobId,
          skill_id: skillId,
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

export function useRemoveJobSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ jobId, skillId }: { jobId: string; skillId: string }) => {
      const { error } = await supabase
        .from('job_skills')
        .delete()
        .eq('job_id', jobId)
        .eq('skill_id', skillId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY })
    },
  })
}
