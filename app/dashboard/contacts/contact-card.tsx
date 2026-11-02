'use client'

import { useState, useTransition } from 'react'
import { type Contact } from '@/lib/schemas/contacts'
import { toast } from 'sonner'
import { deleteContact } from './actions'
import { Button } from '@/components/ui/button'
import { EntityCard } from '@/components/entity-card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { formatMoney } from '@/lib/utils/currency'

interface ContactCardProps {
  contact: Contact
  balance: number
  currencySymbol: string
  onEdit: () => void
  onSuccess: () => void
}

export function ContactCard({ contact, balance, currencySymbol, onEdit, onSuccess }: ContactCardProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    startTransition(async () => {
      await deleteContact(contact.id)
      toast.success('Contact deleted')
      onSuccess()
    })
  }

  const balanceLabel = balance === 0 ? 'Settled' : balance > 0 ? 'Owes you' : 'You owe'
  const balanceBadgeClass = balance === 0
    ? 'bg-muted text-muted-foreground'
    : balance > 0
      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
  const initials = contact.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]!.toUpperCase())
    .join('')

  return (
    <>
      <EntityCard
        href={`/dashboard/contacts/${contact.slug}`}
        name={contact.name}
        icon={<span className="text-sm font-semibold">{initials}</span>}
        iconClassName="rounded-full bg-muted text-foreground"
        amount={formatMoney(Math.abs(balance), currencySymbol)}
        amountClassName={balance < 0 ? 'text-destructive' : undefined}
        amountSub={(
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${balanceBadgeClass}`}>
            {balanceLabel}
          </span>
        )}
        label="contact"
        onEdit={onEdit}
        onDelete={() => setConfirmOpen(true)}
        disabled={isPending}
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete contact</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete
              {' '}
              <strong>{contact.name}</strong>
              ? This action cannot be undone.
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
