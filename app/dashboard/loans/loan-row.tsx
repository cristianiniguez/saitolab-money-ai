'use client'

import { useState, useTransition } from 'react'
import { type Loan } from '@/lib/schemas/loans'
import { RowActions } from '@/components/row-actions'
import { EntityLink, joinNodes } from '@/components/entity-link'
import { toast } from 'sonner'
import { deleteLoan } from './actions'
import { formatMoney } from '@/lib/utils/currency'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'

interface LoanRowProps {
  loan: Loan
  currencySymbol: string
  onEdit: () => void
  onSuccess: () => void
}

const DIRECTION_BADGE = {
  borrowed: { className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: 'Borrowed' },
  lent: { className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: 'Lent' }
}

export function LoanRow({ loan, currencySymbol, onEdit, onSuccess }: LoanRowProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const badge = DIRECTION_BADGE[loan.direction]

  const formattedDate = new Date(loan.date + 'T00:00:00').toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  const formattedAmount = formatMoney(loan.amount, currencySymbol)

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    startTransition(async () => {
      await deleteLoan(loan.id)
      toast.success('Loan deleted')
      onSuccess()
    })
  }

  return (
    <>
      <tr className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
        <td className="hidden px-4 py-3 text-sm text-muted-foreground whitespace-nowrap md:table-cell">{formattedDate}</td>
        <td className="px-3 py-3 text-sm md:px-4">
          <div className="font-medium">{loan.description || <EntityLink type="contacts" entity={loan.contacts} />}</div>
          <div className="mt-0.5 text-xs text-muted-foreground md:hidden">
            {joinNodes([
              formattedDate,
              loan.description && loan.contacts && <EntityLink type="contacts" entity={loan.contacts} />,
              loan.accounts && <EntityLink type="accounts" entity={loan.accounts} />
            ])}
          </div>
        </td>
        <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell"><EntityLink type="contacts" entity={loan.contacts} /></td>
        <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell"><EntityLink type="accounts" entity={loan.accounts} /></td>
        <td className="hidden px-4 py-3 md:table-cell">
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}>
            {badge.label}
          </span>
        </td>
        <td className="px-3 py-3 text-right md:px-4">
          <div className="text-sm font-medium tabular-nums whitespace-nowrap">{formattedAmount}</div>
          <span className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium md:hidden ${badge.className}`}>
            {badge.label}
          </span>
        </td>
        <td className="py-3 pr-2 md:px-4">
          <RowActions
            label="loan"
            onEdit={onEdit}
            onDelete={() => setConfirmOpen(true)}
            disabled={isPending}
          />
        </td>
      </tr>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete loan</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this loan? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isPending}>
              {isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
