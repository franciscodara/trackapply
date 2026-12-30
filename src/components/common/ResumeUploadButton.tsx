import React, { useRef, useState } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { extractTextFromResume } from '../../lib/resumeParser'
import { extractSkillsFromText } from '../../lib/skillExtractor'
import { SkillsImportPreviewModal } from './SkillsImportPreviewModal'
import { useSyncUserSkillsBatch } from '../../hooks/useSkills'

interface ResumeUploadButtonProps {
  /** Variant visual do botão */
  variant?: 'default' | 'fab'
  /** Callback opcional ao finalizar a importação com sucesso */
  onSuccess?: (count: number) => void
}

export const ResumeUploadButton: React.FC<ResumeUploadButtonProps> = ({
  variant = 'default',
  onSuccess,
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const syncBatchMutation = useSyncUserSkillsBatch()

  const [isParsing, setIsParsing] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [detectedSkills, setDetectedSkills] = useState<string[]>([])
  const [showPreview, setShowPreview] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset input so same file can be re-selected
    e.target.value = ''

    setParseError(null)
    setIsParsing(true)
    setShowPreview(true)

    try {
      const text = await extractTextFromResume(file)
      const skills = extractSkillsFromText(text)
      setDetectedSkills(skills)
    } catch (err: any) {
      setParseError(err?.message || 'Erro ao processar o arquivo.')
      setDetectedSkills([])
    } finally {
      setIsParsing(false)
    }
  }

  const handleConfirm = async (selectedSkills: string[]) => {
    setConfirmError(null)
    try {
      const res = await syncBatchMutation.mutateAsync(selectedSkills)
      setShowPreview(false)
      setDetectedSkills([])
      onSuccess?.(res?.count ?? selectedSkills.length)
    } catch (err: any) {
      // Exibe o erro dentro do modal em vez de deixar o botão travado
      setConfirmError(
        err?.message || 'Erro ao salvar as skills. Verifique sua conexão e tente novamente.'
      )
    }
  }

  const handleClose = () => {
    setShowPreview(false)
    setDetectedSkills([])
    setParseError(null)
    setConfirmError(null)
  }

  const isFab = variant === 'fab'

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Upload de currículo"
      />

      {isFab ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isParsing}
          title="Importar currículo"
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-2xl shadow-indigo-500/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-70"
        >
          {isParsing ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Upload className="w-6 h-6" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isParsing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/30 text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer"
        >
          {isParsing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>
            {isParsing ? 'Analisando currículo...' : 'Importar Currículo (.pdf, .doc, .docx) ✨'}
          </span>
        </button>
      )}

      {showPreview && (
        <SkillsImportPreviewModal
          title="Skills detectadas no currículo"
          source="Processado localmente — nenhum dado enviado ao servidor"
          skills={detectedSkills}
          isLoading={isParsing}
          error={parseError ?? confirmError}
          onConfirm={handleConfirm}
          onClose={handleClose}
        />
      )}
    </>
  )
}
