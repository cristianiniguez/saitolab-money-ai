'use client'

import { useState, useTransition } from 'react'
import { type Loan } from '@/lib/schemas/loans'
import { RowActions } from '@/components/row-actions'
import { EntityLink, joinNodes } from '@/components/entity-link'
import { toast } from 'sonner'
import { deleteLoan } from '@/app/dashboard/loans/actions'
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

export function LoanRow({ loan, currencySymbol, onEdit, onSuccess }: LoanRowProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const formattedDate = new Date(`${loan.date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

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
      <tr className="border-b border-border last:border-0">
        <td className="hidden px-4 py-3 text-foreground whitespace-nowrap md:table-cell">{formattedDate}</td>
        <td className="px-3 py-3 md:px-4">
          <div className="text-foreground">{loan.description || '—'}</div>
          <div className="mt-0.5 text-xs text-muted-foreground md:hidden">
            {joinNodes([formattedDate, loan.accounts && <EntityLink type="accounts" entity={loan.accounts} />])}
          </div>
        </td>
        <td className="hidden px-4 py-3 text-muted-foreground md:table-cell"><EntityLink type="accounts" entity={loan.accounts} /></td>
        <td className="hidden px-4 py-3 md:table-cell">
          <span className={loan.direction === 'lent' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
            {loan.direction === 'lent' ? 'Lent' : 'Borrowed'}
          </span>
        </td>
        <td className={`px-3 py-3 text-right tabular-nums whitespace-nowrap md:px-4 ${loan.direction === 'lent' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          <div className="font-semibold">
            {loan.direction === 'lent' ? '+' : '-'}{formatMoney(loan.amount, currencySymbol)}
          </div>
          <div className="text-xs md:hidden">{loan.direction === 'lent' ? 'Lent' : 'Borrowed'}</div>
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
