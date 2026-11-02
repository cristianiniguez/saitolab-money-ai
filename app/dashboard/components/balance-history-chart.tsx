'use client'

import { useId, useState } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import { cn } from '@/lib/utils'
import { type BalancePoint } from '@/lib/balances'

const RANGES = [
  { label: '1W', days: 7 },
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '1Y', days: 365 }
] as const

const chartConfig = {
  balance: { label: 'Balance', color: 'var(--primary)' }
} satisfies ChartConfig

const numberFmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Parse YYYY-MM-DD as a UTC date so labels don't shift with the viewer's timezone.
const parseDate = (key: string) => new Date(`${key}T00:00:00Z`)

const shortDateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

export function BalanceHistoryChart({ history }: { history: BalancePoint[] }) {
  const [days, setDays] = useState<number>(30)
  // useId output may contain characters that break `url(#id)` references.
  const gradientId = `balance-fill-${useId().replace(/[^\w-]/g, '')}`

  const data = history.slice(-days)
  const lastDate = data.at(-1)?.date
  const formatTick = (key: string) => {
    if (key === lastDate) return 'Today'
    return days === 365 ? monthFmt.format(parseDate(key)) : shortDateFmt.format(parseDate(key))
  }

  return (
    <section className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Balance history</h2>
        <div className="flex rounded-lg bg-muted/60 p-0.5">
          {RANGES.map(r => (
            <button
              key={r.label}
              type="button"
              onClick={() => setDays(r.days)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground',
                days === r.days && 'bg-background text-foreground shadow-sm'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <ChartContainer config={chartConfig} className="aspect-auto h-[200px] w-full lg:h-auto lg:min-h-[200px] lg:flex-1">
        <AreaChart data={data} margin={{ top: 8, right: 6, left: 6, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-balance)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--color-balance)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeOpacity={0.5} />
          <YAxis hide domain={['auto', 'auto']} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={32}
            interval="preserveStartEnd"
            tickFormatter={formatTick}
          />
          <ChartTooltip
            cursor={{ strokeDasharray: '4 4' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const point = payload[0].payload as BalancePoint
              return (
                <div className="rounded-md border border-border bg-background px-2 py-1 text-xs shadow-xl">
                  <span className="text-muted-foreground">{shortDateFmt.format(parseDate(point.date))} · </span>
                  <span className="font-semibold">{numberFmt.format(point.balance)}</span>
                </div>
              )
            }}
          />
          <Area
            dataKey="balance"
            type="linear"
            stroke="var(--color-balance)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={({ cx, cy, index }) => index === data.length - 1
              ? <circle key="last" cx={cx} cy={cy} r={3.5} fill="var(--color-balance)" />
              : <g key={index} />}
            activeDot={{ r: 4, fill: 'var(--background)', stroke: 'var(--color-balance)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ChartContainer>
    </section>
  )
}
