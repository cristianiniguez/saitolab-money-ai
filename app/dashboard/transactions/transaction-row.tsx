'use client'

import { useState, useTransition } from 'react'
import { type Transaction } from '@/lib/schemas/transactions'
import { RowActions } from '@/components/row-actions'
import { EntityLink, joinNodes } from '@/components/entity-link'
import { toast } from 'sonner'
import { deleteTransaction } from './actions'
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

interface TransactionRowProps {
  transaction: Transaction
  onEdit: () => void
  onSuccess: () => void
}

const TYPE_BADGE = {
  expense: { className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: 'Expense' },
  income: { className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: 'Income' }
}

export function TransactionTableHead() {
  return (
    <thead>
      <tr className="border-b border-border bg-muted/50">
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Date</th>
        <th className="px-3 py-3 text-left font-medium text-muted-foreground md:px-4">Name</th>
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Account</th>
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Category</th>
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Type</th>
        <th className="px-3 py-3 text-right font-medium text-muted-foreground md:px-4">Amount</th>
        <th className="w-0 py-3 pr-2 md:px-4" />
      </tr>
    </thead>
  )
}

export function TransactionRow({ transaction, onEdit, onSuccess }: TransactionRowProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const badge = TYPE_BADGE[transaction.type]

  const formattedDate = new Date(transaction.date + 'T00:00:00').toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  const formattedAmount = formatMoney(transaction.amount, transaction.accounts?.currencies?.symbol)

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    startTransition(async () => {
      await deleteTransaction(transaction.id)
      toast.success('Transaction deleted')
      onSuccess()
    })
  }

  return (
    <>
      <tr className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
        <td className="hidden px-4 py-3 text-sm text-muted-foreground whitespace-nowrap md:table-cell">{formattedDate}</td>
        <td className="px-3 py-3 text-sm md:px-4">
          <div className="font-medium">{transaction.name}</div>
          <div className="mt-0.5 text-xs text-muted-foreground md:hidden">
            {joinNodes([
              formattedDate,
              transaction.accounts && <EntityLink type="accounts" entity={transaction.accounts} />,
              transaction.categories && <EntityLink type="categories" entity={transaction.categories} />
            ])}
          </div>
        </td>
        <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell"><EntityLink type="accounts" entity={transaction.accounts} /></td>
        <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell"><EntityLink type="categories" entity={transaction.categories} /></td>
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
            label="transaction"
            onEdit={onEdit}
            onDelete={() => setConfirmOpen(true)}
            disabled={isPending}
          />
        </td>
      </tr>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete transaction</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete
              {' '}
              <strong>{transaction.name}</strong>
              ?
              {' '}
              This action cannot be undone.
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
