import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Plus, X, Tag, Check } from 'lucide-react'
import type { Skill } from '../../types/database'
import { useCatalogSkills, useCreateOrGetSkill } from '../../hooks/useSkills'

interface SkillTagAutocompleteProps {
  selectedSkills: Skill[]
  userSkills?: Skill[]
  onAddSkill: (skill: Skill) => Promise<void>
  onRemoveSkill: (skillId: string) => Promise<void>
  placeholder?: string
  emptyMessage?: string
  maxVisible?: number
}

export const SkillTagAutocomplete: React.FC<SkillTagAutocompleteProps> = ({
  selectedSkills,
  userSkills,
  onAddSkill,
  onRemoveSkill,
  placeholder = 'Buscar ou adicionar skill...',
  maxVisible,
}) => {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const { data: catalog = [] } = useCatalogSkills()
  const createOrGetMutation = useCreateOrGetSkill()

  const selectedIds = new Set(selectedSkills.map((s) => s.id))
  const userSkillNames = useMemo(
    () =>
      userSkills
        ? new Set(userSkills.map((us) => us.name.toLowerCase()))
        : null,
    [userSkills]
  )

  const displayedSkills = useMemo(() => {
    if (!userSkillNames) return selectedSkills
    return [...selectedSkills].sort((a, b) => {
      const aMatch = userSkillNames.has(a.name.toLowerCase()) ? 1 : 0
      const bMatch = userSkillNames.has(b.name.toLowerCase()) ? 1 : 0
      return bMatch - aMatch
    })
  }, [selectedSkills, userSkillNames])

  const shouldTruncate =
    maxVisible !== undefined && !showAll && displayedSkills.length > maxVisible
  const visibleSkills = shouldTruncate
    ? displayedSkills.slice(0, maxVisible)
    : displayedSkills
  const hiddenCount = displayedSkills.length - visibleSkills.length

  const filteredCatalog = catalog.filter(
    (s) =>
      !selectedIds.has(s.id) &&
      s.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  const exactMatchExists = catalog.some(
    (s) => s.name.toLowerCase() === query.trim().toLowerCase()
  )

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectSkill = async (skill: Skill) => {
    setIsSubmitting(true)
    try {
      await onAddSkill(skill)
      setQuery('')
      setIsOpen(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateAndAdd = async () => {
    if (!query.trim()) return
    setIsSubmitting(true)
    try {
      const skill = await createOrGetMutation.mutateAsync(query.trim())
      if (!selectedIds.has(skill.id)) {
        await onAddSkill(skill)
      }
      setQuery('')
      setIsOpen(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-3" ref={containerRef}>
      {/* Selected tags */}
      <div className="flex flex-wrap gap-2">
        {displayedSkills.length === 0 ? (
          <span className="text-xs text-slate-500 italic">
            Nenhuma skill vinculada.
          </span>
        ) : (
          <>
            {visibleSkills.map((skill) => {
              const isMatch = userSkillNames
                ? userSkillNames.has(skill.name.toLowerCase())
                : false

              return (
                <span
                  key={skill.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                    userSkillNames
                      ? isMatch
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25 shadow-sm shadow-emerald-500/10'
                        : 'bg-slate-800/70 text-slate-300 border-dashed border-slate-600/80 hover:bg-slate-800 hover:border-slate-500'
                      : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
                  }`}
                >
                  {userSkillNames && isMatch ? (
                    <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                  ) : (
                    <Tag
                      className={`w-3 h-3 shrink-0 ${
                        userSkillNames ? 'text-slate-400' : 'text-indigo-400'
                      }`}
                    />
                  )}
                  <span>{skill.name}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSkill(skill.id)}
                    className="hover:text-rose-400 focus:outline-none transition-colors ml-0.5 cursor-pointer"
                    title="Remover skill"
                    aria-label={`Remover skill ${skill.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )
            })}

            {maxVisible !== undefined && displayedSkills.length > maxVisible && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800/80 hover:bg-slate-700/80 text-indigo-300 border border-slate-700/80 transition-colors cursor-pointer"
              >
                {showAll ? 'Mostrar menos' : `+${hiddenCount} mais`}
              </button>
            )}
          </>
        )}
      </div>

      {/* Autocomplete Input */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              e.preventDefault()
              if (filteredCatalog.length > 0 && exactMatchExists) {
                const match = filteredCatalog.find(
                  (c) => c.name.toLowerCase() === query.trim().toLowerCase()
                )
                if (match) handleSelectSkill(match)
              } else {
                handleCreateAndAdd()
              }
            }
          }}
          placeholder={placeholder}
          disabled={isSubmitting}
          className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
        />

        {/* Dropdown options */}
        {isOpen && (query.trim() || filteredCatalog.length > 0) && (
          <div className="absolute left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-xl bg-slate-900 border border-slate-700/90 shadow-2xl z-40 p-1.5 divide-y divide-slate-800">
            {filteredCatalog.map((skill) => (
              <button
                key={skill.id}
                type="button"
                onClick={() => handleSelectSkill(skill)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-indigo-600/20 hover:text-indigo-200 flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  {skill.name}
                </span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                  Catálogo
                </span>
              </button>
            ))}

            {query.trim() && !exactMatchExists && (
              <button
                type="button"
                onClick={handleCreateAndAdd}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-indigo-300 hover:bg-indigo-500/20 flex items-center gap-2 font-medium transition-colors"
              >
                <Plus className="w-4 h-4 text-indigo-400" />
                <span>
                  Criar e adicionar skill:{' '}
                  <strong className="text-white">"{query.trim()}"</strong>
                </span>
              </button>
            )}

            {filteredCatalog.length === 0 && !query.trim() && (
              <div className="px-3 py-2 text-xs text-slate-500 text-center">
                Digite para buscar no catálogo...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
