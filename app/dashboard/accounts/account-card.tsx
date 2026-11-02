'use client'

import { useState, useTransition } from 'react'
import { BitcoinIcon, LandmarkIcon, WalletIcon } from 'lucide-react'
import { type Account } from '@/lib/schemas/accounts'
import { convertCurrency } from '@/lib/utils/currency'
import { toast } from 'sonner'
import { deleteAccount } from './actions'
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

const TYPE_BADGE: Record<Account['type'], { label: string, className: string }> = {
  bank: { className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: 'Bank' },
  crypto: { className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', label: 'Crypto' },
  wallet: { className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: 'Wallet' }
}

const TYPE_ICON: Record<Account['type'], typeof WalletIcon> = {
  bank: LandmarkIcon,
  crypto: BitcoinIcon,
  wallet: WalletIcon
}

const fmt = (n: number, currencySymbol = 'USD') => {
  try {
    return new Intl.NumberFormat('en-US', { currency: currencySymbol, style: 'currency' }).format(n)
  }
  catch {
    return `${currencySymbol} ${n.toFixed(2)}`
  }
}

interface AccountCardProps {
  account: Account
  balance: number
  onEdit: () => void
  onSuccess: () => void
  mainCurrency?: { symbol: string, slug: string, rate_usd: number } | null
}

export function AccountCard({ account, balance, onEdit, onSuccess, mainCurrency }: AccountCardProps) {
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const badge = TYPE_BADGE[account.type]
  const TypeIcon = TYPE_ICON[account.type]

  const accountRateUsd = account.currencies?.rate_usd ?? 1
  const showConverted = mainCurrency != null
    && account.currencies != null
    && mainCurrency.slug !== account.currencies.symbol.toLowerCase()

  const handleConfirmDelete = () => {
    setConfirmOpen(false)
    startTransition(async () => {
      await deleteAccount(account.id)
      toast.success('Account deleted')
      onSuccess()
    })
  }

  return (
    <>
      <EntityCard
        href={`/dashboard/accounts/${account.slug}`}
        name={account.name}
        icon={<TypeIcon />}
        iconClassName={badge.className}
        meta={(
          <>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${badge.className}`}>
              {badge.label}
            </span>
            {account.currencies && (
              <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-medium">
                {account.currencies.symbol}
              </span>
            )}
          </>
        )}
        amount={fmt(balance, account.currencies?.symbol)}
        amountClassName={balance < 0 ? 'text-destructive' : undefined}
        amountSub={showConverted
          ? `≈ ${fmt(convertCurrency(balance, accountRateUsd, mainCurrency!.rate_usd), mainCurrency!.symbol)}`
          : undefined}
        label="account"
        onEdit={onEdit}
        onDelete={() => setConfirmOpen(true)}
        disabled={isPending}
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete
              {' '}
              <strong>{account.name}</strong>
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
