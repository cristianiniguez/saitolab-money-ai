'use client'

import { useState, useTransition } from 'react'
import { type Transfer } from '@/lib/schemas/transfers'
import { RowActions } from '@/components/row-actions'
import { EntityLink, type EntityRef } from '@/components/entity-link'
import { toast } from 'sonner'
import { deleteTransfer } from './actions'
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

interface TransferRowProps {
  transfer: Transfer
  fromAccount?: EntityRef
  toAccount?: EntityRef
  fromCurrency?: string
  toCurrency?: string
  onEdit: () => void
  onSuccess: () => void
}

export function TransferRow({ transfer, fromAccount, toAccount, fromCurrency, toCurrency, onEdit, onSuccess }: TransferRowProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const formattedDate = new Date(transfer.date + 'T00:00:00').toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    startTransition(async () => {
      await deleteTransfer(transfer.id)
      toast.success('Transfer deleted')
      onSuccess()
    })
  }

  return (
    <>
      <tr className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
        <td className="hidden px-4 py-3 text-sm text-muted-foreground whitespace-nowrap md:table-cell">{formattedDate}</td>
        <td className="px-3 py-3 text-sm md:px-4">
          <div className="font-medium">{transfer.name}</div>
          <div className="mt-0.5 text-xs text-muted-foreground md:hidden">
            {formattedDate}
            {' · '}
            <EntityLink type="accounts" entity={fromAccount} />
            {' → '}
            <EntityLink type="accounts" entity={toAccount} />
          </div>
        </td>
        <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell"><EntityLink type="accounts" entity={fromAccount} /></td>
        <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell"><EntityLink type="accounts" entity={toAccount} /></td>
        <td className="px-3 py-3 text-sm font-medium tabular-nums text-right whitespace-nowrap md:px-4">
          {formatMoney(transfer.amount, fromCurrency)}
          {(transfer.to_amount !== transfer.amount || fromCurrency !== toCurrency) && (
            <span className="block text-xs font-normal text-muted-foreground">
              →
              {' '}
              {formatMoney(transfer.to_amount, toCurrency)}
            </span>
          )}
        </td>
        <td className="py-3 pr-2 md:px-4">
          <RowActions
            label="transfer"
            onEdit={onEdit}
            onDelete={() => setConfirmOpen(true)}
            disabled={isPending}
          />
        </td>
      </tr>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete transfer</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete
              {' '}
              <strong>{transfer.name}</strong>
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
