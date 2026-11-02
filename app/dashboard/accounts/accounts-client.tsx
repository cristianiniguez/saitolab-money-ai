'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon, UploadIcon, WalletIcon } from 'lucide-react'
import { type Account } from '@/lib/schemas/accounts'
import { type Currency } from '@/lib/schemas/currencies'
import { AccountCard } from './account-card'
import { AccountModal } from './account-modal'
import { ImportCsvModal } from './import-csv-modal'
import { Button } from '@/components/ui/button'
import { CARD_GRID_CLASS, EntityCardSkeleton } from '@/components/entity-card'

interface MainCurrency {
  symbol: string
  slug: string
  rate_usd: number
}

interface AccountsClientProps {
  accounts: Account[]
  balances: Record<string, number>
  currencies: Currency[]
  mainCurrencyId?: string | null
  mainCurrency?: MainCurrency | null
}

export function AccountsClient({ accounts, balances, currencies, mainCurrencyId, mainCurrency }: AccountsClientProps) {
  const router = useRouter()
  const [isRefreshing, startRefreshTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const handleSuccess = () => {
    startRefreshTransition(() => {
      router.refresh()
    })
  }

  const openCreate = () => {
    setSelectedAccount(null)
    setModalOpen(true)
  }

  const openEdit = (account: Account) => {
    setSelectedAccount(account)
    setModalOpen(true)
  }

  const skeletonCount = Math.max(accounts.length, 1)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Accounts</h1>
        <div className="flex gap-2 *:flex-1 sm:*:flex-none">
          <Button variant="outline" onClick={() => setImportModalOpen(true)} disabled={isRefreshing}>
            <UploadIcon />
            Import CSV
          </Button>
          <Button onClick={openCreate} disabled={isRefreshing}>
            <PlusIcon />
            New Account
          </Button>
        </div>
      </div>

      {isRefreshing
        ? (
            <div className={CARD_GRID_CLASS}>
              {Array.from({ length: skeletonCount }).map((_, i) => (
                <EntityCardSkeleton key={i} />
              ))}
            </div>
          )
        : accounts.length === 0
          ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-muted/20 py-20 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <WalletIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">No accounts yet</p>
                  <p className="text-sm text-muted-foreground">
                    Create your first account to start tracking your finances.
                  </p>
                </div>
                <Button onClick={openCreate}>
                  <PlusIcon />
                  Create your first account
                </Button>
              </div>
            )
          : (
              <div className={CARD_GRID_CLASS}>
                {accounts.map(account => (
                  <AccountCard
                    key={account.id}
                    account={account}
                    balance={balances[account.id] ?? 0}
                    onEdit={() => openEdit(account)}
                    onSuccess={handleSuccess}
                    mainCurrency={mainCurrency}
                  />
                ))}
              </div>
            )}

      <AccountModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        account={selectedAccount}
        onSuccess={handleSuccess}
        currencies={currencies}
        mainCurrencyId={mainCurrencyId}
      />
      <ImportCsvModal
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        onSuccess={handleSuccess}
      />
    </div>
  )
}
