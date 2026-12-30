import React, { useState, useEffect, useMemo, useRef } from 'react'
import { FileText, StickyNote, Users, History } from 'lucide-react'
import type {
  ApplicationWithDetails,
  Contact,
  ApplicationNote,
} from '../../types/database'
import { useUIStore } from '../../store/useUIStore'
import {
  useUpdateApplication,
  useDeleteApplication,
  useMoveApplication,
} from '../../hooks/useApplications'
import { useStages } from '../../hooks/useStages'
import {
  useAddJobSkill,
  useRemoveJobSkill,
  useCreateOrGetSkill,
  useUserSkills,
  computeMatchDetails,
} from '../../hooks/useSkills'
import { extractSkillsFromText } from '../../lib/skillExtractor'
import {
  useCreateContact,
  useUpdateContact,
  useDeleteContact,
} from '../../hooks/useContacts'
import { useStageHistory } from '../../hooks/useStageHistory'
import { useCreateNote, useUpdateNote, useDeleteNote } from '../../hooks/useNotes'
import { DrawerHeader } from './card-detail/DrawerHeader'
import { JobOverviewSection } from './card-detail/JobOverviewSection'
import { DescriptionTab } from './card-detail/DescriptionTab'
import { NotesTab } from './card-detail/NotesTab'
import { ContactsTab } from './card-detail/ContactsTab'
import { HistoryTab } from './card-detail/HistoryTab'

interface CardDetailModalProps {
  application: ApplicationWithDetails
}

type DetailTab = 'desc' | 'notes' | 'contacts' | 'history'

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  application,
}) => {
  const setSelectedApplicationId = useUIStore(
    (state) => state.setSelectedApplicationId
  )

  const [newNote, setNewNote] = useState('')
  const [editingNote, setEditingNote] = useState<ApplicationNote | null>(null)
  const [appliedAt, setAppliedAt] = useState(
    application.applied_at ? application.applied_at.slice(0, 16) : ''
  )
  const [isSavingNotes, setIsSavingNotes] = useState(false)
  const [activeTab, setActiveTab] = useState<DetailTab>('desc')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [editingContact, setEditingContact] = useState<Partial<Contact> | null>(
    null
  )
  const [isExtractingSkills, setIsExtractingSkills] = useState(false)
  const [extractFeedback, setExtractFeedback] = useState<string | null>(null)
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { data: stages = [] } = useStages()
  const updateMutation = useUpdateApplication()
  const deleteMutation = useDeleteApplication()
  const moveApplicationMutation = useMoveApplication()
  const addJobSkillMutation = useAddJobSkill()
  const removeJobSkillMutation = useRemoveJobSkill()
  const createOrGetSkillMutation = useCreateOrGetSkill()
  const createContactMutation = useCreateContact()
  const updateContactMutation = useUpdateContact()
  const deleteContactMutation = useDeleteContact()
  const createNoteMutation = useCreateNote()
  const updateNoteMutation = useUpdateNote()
  const deleteNoteMutation = useDeleteNote()

  const { data: history = [] } = useStageHistory(application.id)
  const { data: userSkills = [] } = useUserSkills()

  const { job, jobSkills = [], contacts = [], notes = [] } = application

  const userSkillEntities = useMemo(
    () =>
      userSkills
        .map((us) => us.skill)
        .filter((s): s is NonNullable<typeof s> => s != null),
    [userSkills]
  )

  const sortedNotes = useMemo(
    () =>
      [...notes].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [notes]
  )

  const matchDetails = useMemo(
    () => computeMatchDetails(jobSkills, userSkills),
    [jobSkills, userSkills]
  )

  // Sync appliedAt when application changes
  useEffect(() => {
    setAppliedAt(
      application.applied_at ? application.applied_at.slice(0, 16) : ''
    )
  }, [application])

  // Reset transient editing states when switching to another card
  useEffect(() => {
    setEditingContact(null)
    setEditingNote(null)
    setNewNote('')
    setExtractFeedback(null)
  }, [application.id])

  // Lock background scroll & handle Escape key
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedApplicationId(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [setSelectedApplicationId])

  const showExtractFeedback = (message: string) => {
    setExtractFeedback(message)
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = setTimeout(() => {
      setExtractFeedback(null)
    }, 3500)
  }

  const handleExtractSkillsFromDescription = async () => {
    if (!job.description_raw) return
    setIsExtractingSkills(true)
    setExtractFeedback(null)
    let addedCount = 0

    try {
      const extracted = extractSkillsFromText(job.description_raw)
      const existingNames = new Set(jobSkills.map((s) => s.name.toLowerCase()))

      for (const skillName of extracted) {
        if (existingNames.has(skillName.toLowerCase())) continue
        const skillObj = await createOrGetSkillMutation.mutateAsync(skillName)
        if (skillObj?.id) {
          await addJobSkillMutation.mutateAsync({
            jobId: job.id,
            skillId: skillObj.id,
          })
          existingNames.add(skillName.toLowerCase())
          addedCount += 1
        }
      }

      if (addedCount === 0) {
        showExtractFeedback('Nenhuma nova')
      } else if (addedCount === 1) {
        showExtractFeedback('+1 adicionada')
      } else {
        showExtractFeedback(`+${addedCount} adicionadas`)
      }
    } catch (err) {
      console.error('Erro ao extrair skills da descrição:', err)
      showExtractFeedback('Erro ao extrair')
    } finally {
      setIsExtractingSkills(false)
    }
  }

  const handleStageChange = async (toStageId: string) => {
    if (!toStageId || toStageId === application.stage_id) return
    await moveApplicationMutation.mutateAsync({
      applicationId: application.id,
      fromStageId: application.stage_id,
      toStageId,
      stages,
      currentAppliedAt: application.applied_at || null,
    })
  }

  const handleSaveNotes = async () => {
    if (!newNote.trim()) return
    setIsSavingNotes(true)
    try {
      await createNoteMutation.mutateAsync({
        application_id: application.id,
        content: newNote.trim(),
      })
      setNewNote('')
    } finally {
      setIsSavingNotes(false)
    }
  }

  const handleUpdateNote = async () => {
    if (!editingNote || !editingNote.content.trim()) return
    try {
      await updateNoteMutation.mutateAsync({
        id: editingNote.id,
        content: editingNote.content.trim(),
      })
      setEditingNote(null)
    } catch (err) {
      console.error('Failed to update note', err)
    }
  }

  const handleSaveAppliedAt = async (value: string) => {
    setAppliedAt(value)
    await updateMutation.mutateAsync({
      id: application.id,
      applied_at: value ? new Date(value).toISOString() : null,
    })
  }

  const handleSaveDescription = async (value: string | null) => {
    await updateMutation.mutateAsync({
      id: application.id,
      description_override: value,
    })
  }

  const handleDeleteApplication = async () => {
    await deleteMutation.mutateAsync(application.id)
    setSelectedApplicationId(null)
  }

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingContact?.name || !editingContact?.role) return

    if (editingContact.id) {
      await updateContactMutation.mutateAsync({
        id: editingContact.id,
        name: editingContact.name,
        role: editingContact.role,
        email: editingContact.email || null,
        phone: editingContact.phone || null,
        notes: editingContact.notes || null,
      })
    } else {
      await createContactMutation.mutateAsync({
        application_id: application.id,
        name: editingContact.name,
        role: editingContact.role,
        email: editingContact.email || null,
        phone: editingContact.phone || null,
        notes: editingContact.notes || null,
      })
    }
    setEditingContact(null)
  }

  const tabs: Array<{
    id: DetailTab
    label: string
    icon: React.ReactNode
    count?: number
  }> = [
    {
      id: 'desc',
      label: 'Descrição',
      icon: <FileText className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'notes',
      label: 'Notas',
      icon: <StickyNote className="w-4 h-4 shrink-0" />,
      count: notes.length,
    },
    {
      id: 'contacts',
      label: 'Contatos',
      icon: <Users className="w-4 h-4 shrink-0" />,
      count: contacts.length,
    },
    {
      id: 'history',
      label: 'Histórico',
      icon: <History className="w-4 h-4 shrink-0" />,
      count: history.length,
    },
  ]

  const overviewSection = (
    <JobOverviewSection
      application={application}
      matchDetails={matchDetails}
      userSkills={userSkillEntities}
      appliedAt={appliedAt}
      onAppliedAtChange={handleSaveAppliedAt}
      onExtractSkills={handleExtractSkillsFromDescription}
      isExtractingSkills={isExtractingSkills}
      extractFeedback={extractFeedback}
      onAddSkill={async (skill) => {
        await addJobSkillMutation.mutateAsync({
          jobId: job.id,
          skillId: skill.id,
        })
      }}
      onRemoveSkill={async (skillId) => {
        await removeJobSkillMutation.mutateAsync({
          jobId: job.id,
          skillId,
        })
      }}
      isExpandedDesktop={true}
    />
  )

  const tabsBar = (
    <nav
      aria-label="Seções da vaga"
      className="sticky top-0 z-20 shrink-0 flex items-center gap-1 px-4 sm:px-6 bg-slate-950/90 backdrop-blur-md border-b border-white/[0.08] overflow-x-auto no-scrollbar"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative shrink-0 py-3 px-3 text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              isActive
                ? 'border-indigo-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'bg-slate-800/90 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )

  const tabContent = (
    <>
      {activeTab === 'desc' && (
        <DescriptionTab
          descriptionRaw={job.description_raw}
          descriptionOverride={application.description_override}
          onSaveDescription={handleSaveDescription}
          isSavingDescription={updateMutation.isPending}
          resetKey={application.id}
        />
      )}

      {activeTab === 'notes' && (
        <NotesTab
          notes={sortedNotes}
          newNote={newNote}
          onNewNoteChange={setNewNote}
          onAddNote={handleSaveNotes}
          isSavingNotes={isSavingNotes}
          editingNote={editingNote}
          onStartEditNote={setEditingNote}
          onCancelEditNote={() => setEditingNote(null)}
          onEditingNoteChange={setEditingNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={(noteId) => deleteNoteMutation.mutate(noteId)}
        />
      )}

      {activeTab === 'contacts' && (
        <ContactsTab
          contacts={contacts}
          editingContact={editingContact}
          onSetEditingContact={setEditingContact}
          onSaveContact={handleSaveContact}
          onDeleteContact={(contactId) =>
            deleteContactMutation.mutate(contactId)
          }
        />
      )}

      {activeTab === 'history' && <HistoryTab history={history} />}
    </>
  )

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in ${
        isFullscreen ? 'p-0' : 'p-0 lg:p-5 xl:p-6'
      }`}
      onClick={() => setSelectedApplicationId(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Detalhes da vaga ${job.title}`}
        className={`bg-slate-950 flex flex-col shadow-2xl shadow-black/60 overflow-hidden animate-modal-in transition-all duration-200 ease-out ${
          isFullscreen
            ? 'w-screen h-dvh max-w-none rounded-none border-0'
            : 'w-full h-dvh rounded-none lg:w-[95vw] lg:max-w-6xl lg:h-[92dvh] lg:rounded-2xl lg:border lg:border-white/[0.1]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <DrawerHeader
          job={job}
          stages={stages}
          currentStageId={application.stage_id}
          isMovingStage={moveApplicationMutation.isPending}
          onStageChange={handleStageChange}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
          onDelete={handleDeleteApplication}
          isDeleting={deleteMutation.isPending}
          onClose={() => setSelectedApplicationId(null)}
          resetKey={application.id}
        />

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain lg:overflow-hidden lg:grid lg:grid-cols-12">
          {/* Right Sidebar on lg+: Match, Skills, CTAs & Metadata */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:order-2 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain bg-slate-900/25 p-4 sm:p-6 border-b lg:border-b-0 lg:border-l border-white/[0.08]">
            {overviewSection}
          </aside>

          {/* Left Main Area on lg+: Fixed 4-Tab Bar + Scrollable Tab Content */}
          <div className="lg:col-span-7 xl:col-span-8 lg:order-1 lg:flex lg:flex-col lg:min-h-0">
            {tabsBar}
            <div className="p-4 sm:p-6 pb-10 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
              <div className={isFullscreen ? 'max-w-4xl mx-auto' : 'max-w-3xl'}>
                {tabContent}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
