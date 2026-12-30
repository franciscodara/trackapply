import React, { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { Application, Stage } from '../../../types/database'
import {
  findAppliedStage,
  isApplicationSubmitted,
  toLocalDateKey,
} from '../../../utils/analyticsMetrics'

interface ActivityChartProps {
  applications: Application[]
  stages: Stage[]
}

export const ActivityChart: React.FC<ActivityChartProps> = ({
  applications,
  stages,
}) => {
  const data = useMemo(() => {
    if (applications.length === 0) return []

    const appliedStage = findAppliedStage(stages)
    const savedByDate = new Map<string, number>()
    const appliedByDate = new Map<string, number>()
    let earliestDate: Date | null = null

    for (const app of applications) {
      const savedDate = new Date(app.created_at)
      const savedKey = toLocalDateKey(savedDate)
      savedByDate.set(savedKey, (savedByDate.get(savedKey) || 0) + 1)

      if (!earliestDate || savedDate < earliestDate) {
        earliestDate = savedDate
      }

      if (isApplicationSubmitted(app, stages, appliedStage)) {
        const appliedDate = new Date(
          app.applied_at || app.updated_at || app.created_at
        )
        const appliedKey = toLocalDateKey(appliedDate)
        appliedByDate.set(appliedKey, (appliedByDate.get(appliedKey) || 0) + 1)

        if (appliedDate < earliestDate) {
          earliestDate = appliedDate
        }
      }
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const thirtyDaysAgo = new Date(today)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)

    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

    const normalizedEarliest = earliestDate
      ? new Date(
          earliestDate.getFullYear(),
          earliestDate.getMonth(),
          earliestDate.getDate()
        )
      : sevenDaysAgo

    // Limit to last 30 days, and keep at least 7 days so recent data isn't a single point
    const startDate =
      normalizedEarliest < thirtyDaysAgo
        ? thirtyDaysAgo
        : normalizedEarliest > sevenDaysAgo
          ? sevenDaysAgo
          : normalizedEarliest

    const result: Array<{
      date: string
      displayDate: string
      salvas: number
      aplicadas: number
    }> = []

    const currentDate = new Date(startDate)
    while (currentDate <= today) {
      const dateKey = toLocalDateKey(currentDate)
      result.push({
        date: dateKey,
        displayDate: currentDate.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        salvas: savedByDate.get(dateKey) || 0,
        aplicadas: appliedByDate.get(dateKey) || 0,
      })
      currentDate.setDate(currentDate.getDate() + 1)
    }

    return result
  }, [applications, stages])

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[250px] text-slate-500 text-sm">
        Nenhuma atividade recente.
      </div>
    )
  }

  return (
    <div className="w-full h-full min-h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorSalvas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorAplicadas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.42} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1e293b"
            vertical={false}
          />
          <XAxis
            dataKey="displayDate"
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            minTickGap={20}
          />
          <YAxis
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#020617',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '0.75rem',
              color: '#f8fafc',
              fontSize: '12px',
            }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            height={28}
            iconType="circle"
            formatter={(value) => (
              <span className="text-slate-300 text-xs">{value}</span>
            )}
          />
          <Area
            type="monotone"
            dataKey="salvas"
            name="Vagas salvas"
            stroke="#38bdf8"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorSalvas)"
          />
          <Area
            type="monotone"
            dataKey="aplicadas"
            name="Candidaturas aplicadas"
            stroke="#6366f1"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorAplicadas)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
