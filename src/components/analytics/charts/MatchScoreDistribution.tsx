import React, { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { ApplicationWithDetails } from '../../../types/database'

interface MatchScoreDistributionProps {
  applications: ApplicationWithDetails[]
}

export const MatchScoreDistribution: React.FC<MatchScoreDistributionProps> = ({
  applications,
}) => {
  const data = useMemo(() => {
    const buckets = [
      { name: '0–20%', count: 0, color: '#f43f5e' },
      { name: '21–40%', count: 0, color: '#fb7185' },
      { name: '41–60%', count: 0, color: '#f59e0b' },
      { name: '61–80%', count: 0, color: '#34d399' },
      { name: '81–100%', count: 0, color: '#10b981' },
    ]

    let hasScores = false

    for (const app of applications) {
      if (typeof app.matchScore === 'number' && Number.isFinite(app.matchScore)) {
        hasScores = true
        const score = Math.max(0, Math.min(100, app.matchScore))

        if (score <= 20) {
          buckets[0].count += 1
        } else if (score <= 40) {
          buckets[1].count += 1
        } else if (score <= 60) {
          buckets[2].count += 1
        } else if (score <= 80) {
          buckets[3].count += 1
        } else {
          buckets[4].count += 1
        }
      }
    }

    if (!hasScores) return []
    return buckets
  }, [applications])

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[250px] text-slate-500 text-sm gap-2 text-center px-4">
        <p>Nenhuma pontuação (Match Score) encontrada.</p>
        <p className="text-xs text-slate-600">
          Adicione suas skills no Perfil para ver a compatibilidade com as vagas.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full h-full min-h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(30, 41, 59, 0.6)' }}
            contentStyle={{
              backgroundColor: '#020617',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '0.75rem',
              color: '#f8fafc',
              fontSize: '12px',
            }}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={(value) => {
              const numericValue = Number(value ?? 0)
              return [numericValue, numericValue === 1 ? 'Vaga' : 'Vagas']
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
