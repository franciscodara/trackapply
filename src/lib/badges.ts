export type BadgeType = 'bronze' | 'prata' | 'ouro' | 'diamante' | 'jedi'

export interface BadgeConfig {
  id: BadgeType
  name: string
  /** Valor fixo em centavos (undefined = valor livre) */
  amountCents?: number
  priceLabel: string
  description: string
  /** Classes Tailwind */
  text: string
  border: string
  bg: string
  glow: string
}

/** Validade do selo, em meses (renovação manual anual). */
export const BADGE_VALIDITY_MONTHS = 13

/** Valor mínimo do selo de valor livre (centavos). Deve espelhar a Edge Function. */
export const JEDI_MIN_CENTS = 500

export const BADGES: Record<BadgeType, BadgeConfig> = {
  bronze: {
    id: 'bronze',
    name: 'Bronze',
    amountCents: 1990,
    priceLabel: 'R$ 19,90',
    description: 'Doação única anual',
    text: 'text-amber-600',
    border: 'border-amber-700/50',
    bg: 'bg-amber-700/10',
    glow: 'shadow-amber-700/20',
  },
  prata: {
    id: 'prata',
    name: 'Prata',
    amountCents: 2490,
    priceLabel: 'R$ 24,90',
    description: 'Doação única anual',
    text: 'text-slate-300',
    border: 'border-slate-400/50',
    bg: 'bg-slate-400/10',
    glow: 'shadow-slate-400/20',
  },
  ouro: {
    id: 'ouro',
    name: 'Ouro',
    amountCents: 2990,
    priceLabel: 'R$ 29,90',
    description: 'Doação única anual',
    text: 'text-yellow-400',
    border: 'border-yellow-500/50',
    bg: 'bg-yellow-500/10',
    glow: 'shadow-yellow-500/20',
  },
  diamante: {
    id: 'diamante',
    name: 'Diamante',
    amountCents: 3490,
    priceLabel: 'R$ 34,90',
    description: 'Doação única anual',
    text: 'text-cyan-300',
    border: 'border-cyan-400/50',
    bg: 'bg-cyan-400/10',
    glow: 'shadow-cyan-400/20',
  },
  jedi: {
    id: 'jedi',
    name: 'Membro Jedi',
    priceLabel: 'Valor livre',
    description: 'Doe o valor que quiser',
    text: 'text-emerald-400',
    border: 'border-emerald-500/50',
    bg: 'bg-emerald-500/10',
    glow: 'shadow-emerald-500/20',
  },
}

export const TIER_ORDER: BadgeType[] = ['bronze', 'prata', 'ouro', 'diamante']
