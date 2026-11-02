'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRightLeftIcon, PlusIcon, UploadIcon } from 'lucide-react'
import { type Transfer } from '@/lib/schemas/transfers'
import { type Account } from '@/lib/schemas/accounts'
import { TransferRow } from './transfer-row'
import { TransferModal } from './transfer-modal'
import { ImportCsvModal } from './import-csv-modal'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

interface TransfersClientProps {
  transfers: Transfer[]
  accounts: Account[]
}

function TableHead() {
  return (
    <thead>
      <tr className="border-b border-border bg-muted/50">
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Date</th>
        <th className="px-3 py-3 text-left font-medium text-muted-foreground md:px-4">Name</th>
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">From</th>
        <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">To</th>
        <th className="px-3 py-3 text-right font-medium text-muted-foreground md:px-4">Amount</th>
        <th className="w-0 py-3 pr-2 md:px-4" />
      </tr>
    </thead>
  )
}

function TableRowSkeleton() {
  return (
    <tr className="border-b border-border">
      <td className="hidden px-4 py-3 md:table-cell"><Skeleton className="h-4 w-20" /></td>
      <td className="px-3 py-3 md:px-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-1.5 h-3 w-40 md:hidden" />
      </td>
      <td className="hidden px-4 py-3 md:table-cell"><Skeleton className="h-4 w-24" /></td>
      <td className="hidden px-4 py-3 md:table-cell"><Skeleton className="h-4 w-24" /></td>
      <td className="px-3 py-3 md:px-4"><Skeleton className="h-4 w-16 ml-auto" /></td>
      <td className="py-3 pr-2 md:px-4">
        <div className="flex items-center justify-end gap-1.5">
          <Skeleton className="size-6 rounded-md" />
          <Skeleton className="hidden size-6 rounded-md md:block" />
        </div>
      </td>
    </tr>
  )
}

export function TransfersClient({ transfers, accounts }: TransfersClientProps) {
  const router = useRouter()
  const [isRefreshing, startRefreshTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const accountRefs = new Map(accounts.map(a => [a.id, { name: a.name, slug: a.slug }]))
  const accountCurrencies = new Map(accounts.map(a => [a.id, a.currencies?.symbol]))

  const handleSuccess = () => {
    startRefreshTransition(() => {
      router.refresh()
    })
  }

  const openCreate = () => {
    setSelectedTransfer(null)
    setModalOpen(true)
  }

  const openEdit = (transfer: Transfer) => {
    setSelectedTransfer(transfer)
    setModalOpen(true)
  }

  const skeletonCount = Math.max(transfers.length, 1)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Transfers</h1>
        <div className="flex gap-2 *:flex-1 sm:*:flex-none">
          <Button variant="outline" onClick={() => setImportModalOpen(true)} disabled={isRefreshing}>
            <UploadIcon />
            Import CSV
          </Button>
          <Button onClick={openCreate} disabled={isRefreshing}>
            <PlusIcon />
            New Transfer
          </Button>
        </div>
      </div>

      {isRefreshing
        ? (
            <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
              <table className="w-full text-sm">
                <TableHead />
                <tbody>
                  {Array.from({ length: skeletonCount }).map((_, i) => (
                    <TableRowSkeleton key={i} />
                  ))}
                </tbody>
              </table>
            </div>
          )
        : transfers.length === 0
          ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-muted/20 py-20 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <ArrowRightLeftIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">No transfers yet</p>
                  <p className="text-sm text-muted-foreground">
                    Record money moving between your accounts.
                  </p>
                </div>
                <Button onClick={openCreate}>
                  <PlusIcon />
                  Create your first transfer
                </Button>
              </div>
            )
          : (
              <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
                <table className="w-full text-sm">
                  <TableHead />
                  <tbody>
                    {transfers.map(transfer => (
                      <TransferRow
                        key={transfer.id}
                        transfer={transfer}
                        fromAccount={accountRefs.get(transfer.from_account_id)}
                        toAccount={accountRefs.get(transfer.to_account_id)}
                        fromCurrency={accountCurrencies.get(transfer.from_account_id)}
                        toCurrency={accountCurrencies.get(transfer.to_account_id)}
                        onEdit={() => openEdit(transfer)}
                        onSuccess={handleSuccess}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}

      <TransferModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        transfer={selectedTransfer}
        accounts={accounts}
        onSuccess={handleSuccess}
      />
      <ImportCsvModal
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        onSuccess={handleSuccess}
      />
    </div>
  )
}
