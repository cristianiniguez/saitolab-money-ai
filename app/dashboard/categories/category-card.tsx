'use client'

import { useState, useTransition } from 'react'
import { TagIcon } from 'lucide-react'
import { type Category } from '@/lib/schemas/categories'
import { toast } from 'sonner'
import { deleteCategory } from './actions'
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

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { currency: 'USD', style: 'currency' }).format(n)

interface CategoryCardProps {
  category: Category
  balance: number
  onEdit: () => void
  onSuccess: () => void
}

export function CategoryCard({ category, balance, onEdit, onSuccess }: CategoryCardProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    startTransition(async () => {
      await deleteCategory(category.id)
      toast.success('Category deleted')
      onSuccess()
    })
  }

  return (
    <>
      <EntityCard
        href={`/dashboard/categories/${category.slug}`}
        name={category.name}
        icon={<TagIcon />}
        iconClassName="bg-muted text-muted-foreground"
        amount={fmt(balance)}
        amountClassName={balance < 0 ? 'text-destructive' : undefined}
        amountSub="Balance"
        label="category"
        onEdit={onEdit}
        onDelete={() => setConfirmOpen(true)}
        disabled={isPending}
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete
              {' '}
              <strong>{category.name}</strong>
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
