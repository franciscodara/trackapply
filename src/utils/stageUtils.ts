export const getIconForStage = (name: string): string => {
  const lower = name.toLowerCase()
  if (lower.includes('desejo') || lower.includes('vaga') || lower.includes('nova')) return '⭐'
  if (lower.includes('selecionada') || lower.includes('triagem') || lower.includes('review')) return '🔍'
  if (lower.includes('candidatad') || lower.includes('aplicad') || lower.includes('enviad')) return '📤'
  if (lower.includes('entrevista') || lower.includes('rh') || lower.includes('papo')) return '🎙️'
  if (lower.includes('técnic') || lower.includes('tech') || lower.includes('teste')) return '💻'
  if (lower.includes('oferta') || lower.includes('offer') || lower.includes('proposta') || lower.includes('aprovad')) return '🎉'
  if (lower.includes('rejeitad') || lower.includes('lost') || lower.includes('não') || lower.includes('recusad')) return '❌'
  return '📌'
}
