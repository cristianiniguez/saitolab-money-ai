import { type ComponentType, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowDownLeftIcon, ArrowLeftRightIcon, ArrowUpRightIcon, HandCoinsIcon } from 'lucide-react'
import { EntityLink, joinNodes, type EntityRef } from '@/components/entity-link'
import { cn } from '@/lib/utils'

const numberFmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const formatNumber = (n: number) => numberFmt.format(n)

const shortDateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const formatDate = (date: string) => shortDateFmt.format(new Date(`${date.slice(0, 10)}T00:00:00Z`))

function SectionCard({ title, href, linkLabel, children }: { title: string, href: string, linkLabel: string, children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <Link href={href} className="text-sm font-medium text-primary hover:underline underline-offset-4">
          {linkLabel}
        </Link>
      </div>
      {children}
    </section>
  )
}

function EmptyState({ children }: { children: ReactNode }) {
  return <p className="py-4 text-center text-sm text-muted-foreground">{children}</p>
}

// ---------- Where your money is ----------

export interface MoneyGroup {
  key: string
  label: string
  count: number
  noun: string
  total: number
  color: string
}

export function MoneyBreakdown({ groups }: { groups: MoneyGroup[] }) {
  const positiveTotal = groups.reduce((sum, g) => sum + Math.max(g.total, 0), 0)
  const share = (g: MoneyGroup) => positiveTotal > 0 ? Math.max(g.total, 0) / positiveTotal : 0
  const visible = groups.filter(g => share(g) > 0)

  return (
    <SectionCard title="Where your money is" href="/dashboard/accounts" linkLabel="Accounts">
      {groups.length === 0
        ? <EmptyState>Add accounts to see where your money is.</EmptyState>
        : (
            <>
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted">
                {visible.map(g => (
                  <div
                    key={g.key}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{ width: `${share(g) * 100}%`, minWidth: 6, backgroundColor: g.color }}
                  />
                ))}
              </div>
              <ul className="flex flex-col gap-2.5 text-sm">
                {groups.map(g => (
                  <li key={g.key} className="flex items-center gap-2.5">
                    <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: g.color }} />
                    <span className="min-w-0 flex-1 truncate">
                      {g.label}
                      <span className="text-muted-foreground"> · {g.count} {g.noun}{g.count === 1 ? '' : 's'}</span>
                    </span>
                    <span className="w-10 text-right text-muted-foreground">{Math.round(share(g) * 100)}%</span>
                    <span className={cn('w-24 text-right font-semibold tabular-nums', g.total < 0 && 'text-destructive')}>
                      {formatNumber(g.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
    </SectionCard>
  )
}

// ---------- Top spending ----------

export interface SpendingItem {
  key: string
  category: EntityRef | null
  amount: number
}

const SPENDING_COLORS = ['var(--chart-4)', 'var(--chart-1)', 'var(--chart-3)', 'var(--chart-5)', 'var(--chart-2)']

export function TopSpending({ items, monthTotal }: { items: SpendingItem[], monthTotal: number }) {
  return (
    <SectionCard title="Top spending" href="/dashboard/categories" linkLabel="Categories">
      {items.length === 0
        ? <EmptyState>No expenses this month yet.</EmptyState>
        : (
            <ul className="flex flex-col gap-4 text-sm">
              {items.map((item, i) => {
                const pct = monthTotal > 0 ? item.amount / monthTotal : 0
                return (
                  <li key={item.key} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate">
                        <EntityLink type="categories" entity={item.category} fallback="Uncategorized" />
                      </span>
                      <span className="shrink-0 tabular-nums">
                        <span className="font-semibold">{formatNumber(item.amount)}</span>
                        <span className="text-muted-foreground"> · {Math.round(pct * 100)}%</span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct * 100}%`, minWidth: 6, backgroundColor: SPENDING_COLORS[i % SPENDING_COLORS.length] }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
    </SectionCard>
  )
}

// ---------- Recent activity ----------

export type RecentItemKind = 'income' | 'expense' | 'transfer' | 'lent' | 'borrowed'

export interface RecentItem {
  id: string
  kind: RecentItemKind
  name: string
  date: string
  amount: number
  meta: ReactNode[]
}

const KIND_STYLES: Record<RecentItemKind, { icon: ComponentType<{ className?: string }>, className: string }> = {
  income: { icon: ArrowDownLeftIcon, className: 'bg-primary/15 text-primary' },
  expense: { icon: ArrowUpRightIcon, className: 'bg-destructive/15 text-destructive' },
  transfer: { icon: ArrowLeftRightIcon, className: 'bg-chart-5/15 text-chart-5' },
  lent: { icon: HandCoinsIcon, className: 'bg-chart-4/15 text-chart-4' },
  borrowed: { icon: HandCoinsIcon, className: 'bg-chart-4/15 text-chart-4' }
}

export function RecentActivity({ items }: { items: RecentItem[] }) {
  return (
    <SectionCard title="Recent activity" href="/dashboard/transactions" linkLabel="See all">
      {items.length === 0
        ? <EmptyState>No activity yet.</EmptyState>
        : (
            <ul className="-my-1 divide-y divide-border">
              {items.map(item => {
                const { icon: Icon, className } = KIND_STYLES[item.kind]
                const signed = item.kind === 'expense' || item.kind === 'lent' ? -item.amount : item.amount
                return (
                  <li key={`${item.kind}-${item.id}`} className="flex items-center gap-3 py-3">
                    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', className)}>
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{item.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {joinNodes([...item.meta, formatDate(item.date)])}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 font-semibold tabular-nums',
                        item.kind === 'transfer' ? 'text-foreground' : signed < 0 ? 'text-destructive' : 'text-primary'
                      )}
                    >
                      {item.kind !== 'transfer' && (signed < 0 ? '−' : '+')}
                      {formatNumber(Math.abs(item.amount))}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
    </SectionCard>
  )
}
