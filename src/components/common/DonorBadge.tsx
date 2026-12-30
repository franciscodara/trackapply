import React from 'react'
import { Medal, Gem, Sword } from 'lucide-react'
import { BADGES, type BadgeType } from '../../lib/badges'

const ICONS: Record<BadgeType, React.ElementType> = {
  bronze: Medal,
  prata: Medal,
  ouro: Medal,
  diamante: Gem,
  jedi: Sword,
}

interface DonorBadgeProps {
  type: BadgeType
  className?: string
}

export const DonorBadge: React.FC<DonorBadgeProps> = ({ type, className = '' }) => {
  const cfg = BADGES[type]
  const Icon = ICONS[type]
  return (
    <span
      title={`Selo ${cfg.name}`}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${cfg.bg} ${cfg.border} ${cfg.text} ${cfg.glow} ${className}`}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      {cfg.name}
    </span>
  )
}
