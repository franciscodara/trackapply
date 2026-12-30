import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Stage, StageHistory } from '../types/database'

export interface StageHistoryWithDetails extends StageHistory {
  fromStage?: Stage | null
  toStage?: Stage | null
}

export function useStageHistory(applicationId: string | null) {
  return useQuery({
    queryKey: ['stage_history', applicationId],
    enabled: !!applicationId,
    queryFn: async (): Promise<StageHistoryWithDetails[]> => {
      if (!applicationId) return []

      const { data: historyData, error: historyError } = await supabase
        .from('stage_history')
        .select('*')
        .eq('application_id', applicationId)
        .order('changed_at', { ascending: true })

      if (historyError) throw historyError

      // Fetch all stages to map names
      const { data: stagesData } = await supabase.from('stages').select('*')

      const stageMap = new Map<string, Stage>()
      ;(stagesData || []).forEach((st) => stageMap.set(st.id, st))

      return (historyData || []).map((h) => ({
        ...h,
        fromStage: h.from_stage_id ? stageMap.get(h.from_stage_id) : null,
        toStage: stageMap.get(h.to_stage_id) || null,
      }))
    },
  })
}
