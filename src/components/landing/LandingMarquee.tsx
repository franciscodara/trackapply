import React from 'react'
import {
  FileUp,
  Target,
  KanbanSquare,
  BarChart3,
  StickyNote,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react'
import { IndeedMiniIcon, LinkedinMiniIcon } from './PlatformIcons'

const MARQUEE_ITEMS = [
  {
    label: 'LinkedIn',
    icon: <LinkedinMiniIcon className="w-4 h-4 text-[#0A66C2]" />,
  },
  {
    label: 'Indeed Brasil',
    icon: <IndeedMiniIcon className="w-4 h-4 text-blue-400" />,
  },
  {
    label: 'Cadastro manual',
    icon: <PlusCircle className="w-4 h-4 text-indigo-400" />,
  },
  {
    label: 'Currículo PDF / DOCX',
    icon: <FileUp className="w-4 h-4 text-violet-400" />,
  },
  {
    label: 'Match de skills',
    icon: <Target className="w-4 h-4 text-emerald-400" />,
  },
  {
    label: 'Kanban 8 etapas',
    icon: <KanbanSquare className="w-4 h-4 text-sky-400" />,
  },
  {
    label: 'Analytics de funil',
    icon: <BarChart3 className="w-4 h-4 text-amber-400" />,
  },
  {
    label: 'Notas & recrutadores',
    icon: <StickyNote className="w-4 h-4 text-pink-400" />,
  },
  {
    label: '100% gratuito',
    icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  },
]

const MarqueeRow: React.FC<{ ariaHidden?: boolean }> = ({ ariaHidden }) => (
  <div
    className="flex items-center shrink-0 gap-3 pr-3"
    aria-hidden={ariaHidden}
  >
    {MARQUEE_ITEMS.map((item) => (
      <span
        key={item.label}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/70 border border-white/[0.07] text-xs sm:text-sm font-medium text-slate-300 whitespace-nowrap"
      >
        {item.icon}
        <span>{item.label}</span>
      </span>
    ))}
  </div>
)

export const LandingMarquee: React.FC = () => {
  return (
    <section
      aria-label="Recursos e plataformas compatíveis"
      className="relative py-5 border-y border-white/[0.06] bg-slate-900/25 overflow-hidden lp-marquee-group"
    >
      {/* Left & Right fade masks */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-slate-950 to-transparent z-10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-slate-950 to-transparent z-10 pointer-events-none"
      />

      <div className="lp-marquee-track">
        <MarqueeRow />
        <MarqueeRow ariaHidden />
      </div>
    </section>
  )
}
