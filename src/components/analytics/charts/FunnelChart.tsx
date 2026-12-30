import React, { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import type { Application, Stage } from '../../../types/database'
import {
  findAppliedStage,
  getStageSemanticColor,
} from '../../../utils/analyticsMetrics'

interface FunnelChartProps {
  applications: Application[]
  stages: Stage[]
}

export const FunnelChart: React.FC<FunnelChartProps> = ({
  applications,
  stages,
}) => {
  const { data, total } = useMemo(() => {
    const sortedStages = [...stages].sort((a, b) => a.order - b.order)
    const appliedStage = findAppliedStage(sortedStages)
    const totalCount = applications.length

    const items = sortedStages
      .map((stage, index) => {
        const value = applications.filter(
          (app) => app.stage_id === stage.id
        ).length
        const percent =
          totalCount > 0 ? Math.round((value / totalCount) * 100) : 0
        return {
          name: stage.name,
          value,
          percent,
          fill: getStageSemanticColor(stage, index, appliedStage),
        }
      })
      .filter((item) => item.value > 0)

    return { data: items, total: totalCount }
  }, [applications, stages])

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[240px] text-slate-500 text-sm">
        Nenhuma vaga encontrada no board.
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="relative w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '0.75rem',
                color: '#f8fafc',
                fontSize: '12px',
              }}
              itemStyle={{ color: '#e2e8f0' }}
              formatter={(value, name) => {
                const numericValue = Number(value ?? 0)
                const percent =
                  total > 0 ? Math.round((numericValue / total) * 100) : 0
                const label = numericValue === 1 ? 'vaga' : 'vagas'
                return [`${numericValue} ${label} (${percent}%)`, String(name)]
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white tabular-nums leading-none">
            {total}
          </span>
          <span className="text-[11px] text-slate-400 mt-1">no board</span>
        </div>
      </div>

      <ul className="w-full flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-1">
        {data.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-1.5 text-xs text-slate-300"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.fill }}
              aria-hidden="true"
            />
            <span className="truncate max-w-[140px]">{item.name}</span>
            <span className="text-slate-500 tabular-nums font-medium">
              {item.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
