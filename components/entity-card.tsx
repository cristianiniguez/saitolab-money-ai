'use client'

import { type ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { RowActions } from '@/components/row-actions'
import { Skeleton } from '@/components/ui/skeleton'

interface EntityCardProps {
  href: string
  name: string
  /** Icon or initials shown in the leading tile. */
  icon: ReactNode
  iconClassName?: string
  /** Small line under the name (badges, currency, etc). */
  meta?: ReactNode
  amount: string
  amountClassName?: string
  /** Line under the amount (conversion, status pill, etc). */
  amountSub?: ReactNode
  /** Singular noun used in action labels, e.g. "account". */
  label: string
  onEdit: () => void
  onDelete: () => void
  disabled?: boolean
}

/**
 * Card for list pages (accounts, categories, contacts).
 * The whole card links to the detail page; the actions menu sits above the link layer.
 */
export function EntityCard({
  href,
  name,
  icon,
  iconClassName,
  meta,
  amount,
  amountClassName,
  amountSub,
  label,
  onEdit,
  onDelete,
  disabled
}: EntityCardProps) {
  return (
    <div
      className={cn(
        'group relative flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-sm transition-colors sm:p-5',
        'hover:border-foreground/20 hover:bg-muted/30',
        'has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring',
        disabled && 'pointer-events-none opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg]:size-5', iconClassName)}>
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="block truncate font-semibold leading-tight outline-none after:absolute after:inset-0 after:rounded-xl"
          >
            {name}
          </Link>
          {meta && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {meta}
            </div>
          )}
        </div>
        <div className="relative z-10 -mr-1.5 -mt-1">
          <RowActions label={label} onEdit={onEdit} onDelete={onDelete} disabled={disabled} menuOnly />
        </div>
      </div>

      <div className="mt-auto">
        <div className={cn('text-2xl font-semibold tracking-tight tabular-nums', amountClassName)}>
          {amount}
        </div>
        {amountSub && (
          <div className="mt-1 text-xs text-muted-foreground tabular-nums">{amountSub}</div>
        )}
      </div>
    </div>
  )
}

export function EntityCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="size-7 rounded-md" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  )
}

export const CARD_GRID_CLASS = 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3'
