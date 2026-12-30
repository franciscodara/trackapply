import { create } from 'zustand'

export type JobSourceFilter = 'all' | 'linkedin' | 'indeed' | 'manual'

export interface KanbanFilters {
  keyword: string
  company: string
  location: string
  source: JobSourceFilter
  dateRange: {
    start: string | null
    end: string | null
  }
}

interface UIStore {
  filters: KanbanFilters
  selectedApplicationId: string | null
  isStageSettingsOpen: boolean
  isAnalyticsOpen: boolean
  isContactModalOpen: boolean
  isAddManualJobOpen: boolean
  selectedStageIdForManualJob: string | null
  setFilter: <K extends keyof KanbanFilters>(key: K, value: KanbanFilters[K]) => void
  resetFilters: () => void
  setSelectedApplicationId: (id: string | null) => void
  setIsStageSettingsOpen: (open: boolean) => void
  setIsAnalyticsOpen: (open: boolean) => void
  setIsContactModalOpen: (open: boolean) => void
  toggleAnalytics: () => void
  openAddManualJob: (stageId?: string) => void
  closeAddManualJob: () => void
}

const initialFilters: KanbanFilters = {
  keyword: '',
  company: '',
  location: '',
  source: 'all',
  dateRange: {
    start: null,
    end: null,
  },
}

export const useUIStore = create<UIStore>((set) => ({
  filters: initialFilters,
  selectedApplicationId: null,
  isStageSettingsOpen: false,
  isAnalyticsOpen: false,
  isContactModalOpen: false,
  isAddManualJobOpen: false,
  selectedStageIdForManualJob: null,
  setFilter: (key, value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value,
      },
    })),
  resetFilters: () =>
    set({
      filters: initialFilters,
    }),
  setSelectedApplicationId: (id) =>
    set({
      selectedApplicationId: id,
    }),
  setIsStageSettingsOpen: (open) =>
    set({
      isStageSettingsOpen: open,
    }),
  setIsAnalyticsOpen: (open) =>
    set({
      isAnalyticsOpen: open,
    }),
  setIsContactModalOpen: (open) =>
    set({
      isContactModalOpen: open,
    }),
  toggleAnalytics: () =>
    set((state) => ({
      isAnalyticsOpen: !state.isAnalyticsOpen,
    })),
  openAddManualJob: (stageId) =>
    set({
      isAddManualJobOpen: true,
      selectedStageIdForManualJob: stageId ?? null,
    }),
  closeAddManualJob: () =>
    set({
      isAddManualJobOpen: false,
      selectedStageIdForManualJob: null,
    }),
}))
