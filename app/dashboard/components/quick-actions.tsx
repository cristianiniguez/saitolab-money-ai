'use client'

import { useState, type ComponentType } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeftRightIcon, HandCoinsIcon, MinusIcon, PlusIcon } from 'lucide-react'
import { type Account } from '@/lib/schemas/accounts'
import { type Category } from '@/lib/schemas/categories'
import { type Contact } from '@/lib/schemas/contacts'
import { type TransactionType } from '@/lib/schemas/transactions'
import { TransactionModal } from '../transactions/transaction-modal'
import { TransferModal } from '../transfers/transfer-modal'
import { LoanModal } from '../loans/loan-modal'

type ActionKey = 'expense' | 'income' | 'transfer' | 'loan'

const ACTIONS: { key: ActionKey, label: string, icon: ComponentType<{ className?: string }>, className: string }[] = [
  { key: 'expense', label: 'Expense', icon: MinusIcon, className: 'text-destructive' },
  { key: 'income', label: 'Income', icon: PlusIcon, className: 'text-primary' },
  { key: 'transfer', label: 'Transfer', icon: ArrowLeftRightIcon, className: 'text-chart-5' },
  { key: 'loan', label: 'Loan', icon: HandCoinsIcon, className: 'text-chart-4' }
]

interface QuickActionsProps {
  accounts: Account[]
  categories: Category[]
  contacts: Contact[]
  mainCurrencyId: string | null
}

export function QuickActions({ accounts, categories, contacts, mainCurrencyId }: QuickActionsProps) {
  const router = useRouter()
  const [open, setOpen] = useState<ActionKey | null>(null)
  const [transactionType, setTransactionType] = useState<TransactionType>('expense')

  const handleOpen = (key: ActionKey) => {
    if (key === 'expense' || key === 'income') setTransactionType(key)
    setOpen(key)
  }
  const onOpenChange = (value: boolean) => {
    if (!value) setOpen(null)
  }
  const onSuccess = () => router.refresh()

  return (
    <>
      <div className="grid grid-cols-4 gap-3">
        {ACTIONS.map(({ key, label, icon: Icon, className }) => (
          <button
            key={key}
            type="button"
            onClick={() => handleOpen(key)}
            className="group flex flex-col items-center gap-2 rounded-xl text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex aspect-square w-full max-w-14 items-center justify-center rounded-2xl border border-border bg-card transition-colors group-hover:bg-muted">
              <Icon className={`size-5 ${className}`} />
            </span>
            {label}
          </button>
        ))}
      </div>

      <TransactionModal
        open={open === 'expense' || open === 'income'}
        onOpenChange={onOpenChange}
        defaultType={transactionType}
        accounts={accounts}
        categories={categories}
        onSuccess={onSuccess}
      />
      <TransferModal
        open={open === 'transfer'}
        onOpenChange={onOpenChange}
        accounts={accounts}
        onSuccess={onSuccess}
      />
      <LoanModal
        open={open === 'loan'}
        onOpenChange={onOpenChange}
        contacts={contacts}
        accounts={accounts}
        mainCurrencyId={mainCurrencyId}
        onSuccess={onSuccess}
      />
    </>
  )
}
