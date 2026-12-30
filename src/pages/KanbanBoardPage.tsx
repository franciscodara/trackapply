import React, { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
} from '@dnd-kit/core'
import type {
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core'
import { Navbar } from '../components/layout/Navbar'
import { KanbanFiltersBar } from '../components/kanban/KanbanFiltersBar'
import { KanbanColumn } from '../components/kanban/KanbanColumn'
import { KanbanCard } from '../components/kanban/KanbanCard'
import { CardDetailModal } from '../components/kanban/CardDetailModal'
import { AddManualJobModal } from '../components/kanban/AddManualJobModal'
import { StageSettingsModal } from '../components/settings/StageSettingsModal'
import { ProfileSkillsBanner } from '../components/common/ProfileSkillsBanner'
import { ResumeUploadButton } from '../components/common/ResumeUploadButton'
import { AnalyticsDashboardModal } from '../components/analytics/AnalyticsDashboardModal'
import { useStages } from '../hooks/useStages'
import {
  useApplications,
  useMoveApplication,
} from '../hooks/useApplications'
import { useUserSkills } from '../hooks/useSkills'
import { useUIStore } from '../store/useUIStore'
import type { ApplicationWithDetails } from '../types/database'

export const KanbanBoardPage: React.FC = () => {
  const { data: stages = [], isLoading: stagesLoading } = useStages()
  const { data: applications = [], isLoading: appsLoading } = useApplications()
  const { data: userSkills = [] } = useUserSkills()
  const moveMutation = useMoveApplication()

  const { filters, selectedApplicationId } = useUIStore()

  const [activeCard, setActiveCard] =
    useState<ApplicationWithDetails | null>(null)

  // Dnd sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  // Filter applications logic
  const filteredApplications = applications.filter((app) => {
    const { job } = app

    // Keyword filter (title or description)
    if (filters.keyword.trim()) {
      const q = filters.keyword.toLowerCase()
      const titleMatch = job.title.toLowerCase().includes(q)
      const descMatch =
        app.description_override?.toLowerCase().includes(q) ||
        job.description_raw?.toLowerCase().includes(q) ||
        false
      if (!titleMatch && !descMatch) return false
    }

    // Company filter
    if (filters.company.trim()) {
      const q = filters.company.toLowerCase()
      if (!job.company_name.toLowerCase().includes(q)) return false
    }

    // Location filter
    if (filters.location.trim()) {
      const q = filters.location.toLowerCase()
      if (!job.location?.toLowerCase().includes(q)) return false
    }

    // Source filter
    if (filters.source !== 'all' && job.source !== filters.source) {
      return false
    }

    // Date range filter (checking created_at or applied_at)
    if (filters.dateRange.start) {
      const start = new Date(filters.dateRange.start).getTime()
      const appDate = new Date(app.applied_at || app.created_at).getTime()
      if (appDate < start) return false
    }
    if (filters.dateRange.end) {
      // End of day
      const end =
        new Date(filters.dateRange.end).getTime() +
        24 * 60 * 60 * 1000 -
        1
      const appDate = new Date(app.applied_at || app.created_at).getTime()
      if (appDate > end) return false
    }

    return true
  })

  // Group applications by stage_id
  const applicationsByStage = new Map<string, ApplicationWithDetails[]>()
  stages.forEach((stage) => applicationsByStage.set(stage.id, []))

  filteredApplications.forEach((app) => {
    const list = applicationsByStage.get(app.stage_id)
    if (list) {
      list.push(app)
    } else {
      // If stage wasn't found in map, put in first stage or initialize
      const fallbackList = applicationsByStage.get(stages[0]?.id)
      if (fallbackList) fallbackList.push(app)
    }
  })

  // Selected Application for Detail Modal
  const selectedApplication = selectedApplicationId
    ? applications.find((a) => a.id === selectedApplicationId) || null
    : null

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    if (active.data.current?.type === 'Application') {
      setActiveCard(active.data.current.application)
    }
  }

  const handleDragOver = (_event: DragOverEvent) => {
    // Handled in dragEnd
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCard(null)
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const card = applications.find((a) => a.id === activeId)
    if (!card) return

    // Identify Target Stage
    let targetStageId: string | null = null

    if (over.data.current?.type === 'Stage') {
      targetStageId = over.id as string
    } else if (over.data.current?.type === 'Application') {
      const overCard = applications.find((a) => a.id === overId)
      if (overCard) {
        targetStageId = overCard.stage_id
      }
    }

    if (!targetStageId || targetStageId === card.stage_id) return

    await moveMutation.mutateAsync({
      applicationId: card.id,
      fromStageId: card.stage_id,
      toStageId: targetStageId,
      stages,
      currentAppliedAt: card.applied_at,
    })
  }

  const isLoading = stagesLoading || appsLoading

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col overflow-hidden">
      <Navbar />
      <KanbanFiltersBar />

      {/* Banner contextual: exibido apenas quando perfil de skills está vazio */}
      {!appsLoading && userSkills.length === 0 && (
        <ProfileSkillsBanner />
      )}

      <main className="flex-1 flex flex-col overflow-x-auto p-4 sm:p-6 lg:p-8">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            Carregando o seu Kanban...
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex items-start gap-4 pb-6 min-h-[calc(100vh-12rem)]">
              {stages.map((stage) => (
                <KanbanColumn
                  key={stage.id}
                  stage={stage}
                  applications={applicationsByStage.get(stage.id) || []}
                />
              ))}
            </div>

            {/* Drag overlay for smooth drag animation */}
            <DragOverlay>
              {activeCard ? <KanbanCard application={activeCard} /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      {/* Analytics Dashboard */}
      <AnalyticsDashboardModal />

      {/* Modais Globais */}
      {selectedApplication && (
        <CardDetailModal application={selectedApplication} />
      )}
      <StageSettingsModal />
      <AddManualJobModal />

      {/* FAB flutuante de upload de currículo — sempre visível no board */}
      <ResumeUploadButton variant="fab" />
    </div>
  )
}
