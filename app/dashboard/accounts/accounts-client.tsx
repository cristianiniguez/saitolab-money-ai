'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatDistanceToNowStrict } from 'date-fns'
import {
  ChevronRightIcon,
  CircleDollarSignIcon,
  EllipsisVerticalIcon,
  LandmarkIcon,
  PlusIcon,
  RefreshCwIcon,
  UploadIcon,
  WalletIcon
} from 'lucide-react'
import { toast } from 'sonner'
import { type Account, type AccountType } from '@/lib/schemas/accounts'
import { type Currency } from '@/lib/schemas/currencies'
import { convertCurrency } from '@/lib/utils/currency'
import { cn } from '@/lib/utils'
import { deleteAccount } from './actions'
import { AccountModal } from './account-modal'
import { ImportCsvModal } from './import-csv-modal'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { RowActions } from '@/components/row-actions'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'

// Same group labels/colors as the dashboard's "Where your money is" section.
const ACCOUNT_GROUPS: { type: AccountType, label: string, color: string, icon: typeof WalletIcon }[] = [
  { color: 'var(--chart-1)', icon: WalletIcon, label: 'Cash', type: 'wallet' },
  { color: 'var(--chart-3)', icon: LandmarkIcon, label: 'Banks', type: 'bank' },
  { color: 'var(--chart-5)', icon: CircleDollarSignIcon, label: 'Crypto', type: 'crypto' }
]

const numberFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
const formatNumber = (n: number) => numberFmt.format(n)
const tint = (color: string) => `color-mix(in oklab, ${color} 15%, transparent)`

interface MainCurrency {
  symbol: string
  slug: string
  type: string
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
  const [isDeleting, startDeleteTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null)
  const [showEmpty, setShowEmpty] = useState(false)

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

  const handleConfirmDelete = () => {
    const account = accountToDelete
    if (!account) return
    setAccountToDelete(null)
    startDeleteTransition(async () => {
      await deleteAccount(account.id)
      toast.success('Account deleted')
      handleSuccess()
    })
  }

  // ---------- Currency conversion (mirrors the dashboard) ----------
  // rate_usd = units of a currency per 1 USD; non-fiat main currencies fall back to USD.
  const isFiat = mainCurrency?.type === 'fiat'
  const currencyCode = isFiat ? mainCurrency.slug.toUpperCase() : 'USD'
  const targetRate = isFiat ? Number(mainCurrency.rate_usd) : 1
  const currenciesById = new Map(currencies.map(c => [c.id, c]))

  const balanceOf = (account: Account) => balances[account.id] ?? 0
  const rateOf = (account: Account) => Number(account.currencies?.rate_usd)
  const toMain = (account: Account) => {
    const rate = rateOf(account)
    return rate > 0 ? convertCurrency(balanceOf(account), rate, targetRate) : balanceOf(account)
  }
  const toUsd = (account: Account) => {
    const rate = rateOf(account)
    return rate > 0 ? convertCurrency(balanceOf(account), rate, 1) : balanceOf(account)
  }
  const isCryptoCurrency = (account: Account) => currenciesById.get(account.currency_id)?.type === 'crypto'
  const isMainCurrency = (account: Account) => account.currencies?.symbol.toUpperCase() === currencyCode

  const total = accounts.reduce((sum, a) => sum + toMain(a), 0)
  const fiatTotal = accounts.filter(a => !isCryptoCurrency(a)).reduce((sum, a) => sum + toMain(a), 0)
  const cryptoTotal = accounts.filter(isCryptoCurrency).reduce((sum, a) => sum + toUsd(a), 0)

  // Reference rate: the crypto currency holding the most value.
  const topCrypto = accounts
    .filter(isCryptoCurrency)
    .sort((a, b) => Math.abs(toMain(b)) - Math.abs(toMain(a)))[0]
  const refCurrency = topCrypto ? currenciesById.get(topCrypto.currency_id) : undefined
  const refRate = refCurrency && Number(refCurrency.rate_usd) > 0
    ? convertCurrency(1, Number(refCurrency.rate_usd), targetRate)
    : null

  const emptyCount = accounts.filter(a => balanceOf(a) === 0).length
  const visibleAccounts = showEmpty ? accounts : accounts.filter(a => balanceOf(a) !== 0)
  const groups = ACCOUNT_GROUPS
    .map(group => {
      const items = visibleAccounts
        .filter(a => a.type === group.type)
        .sort((a, b) => toMain(b) - toMain(a))
      const groupTotal = accounts.filter(a => a.type === group.type).reduce((sum, a) => sum + toMain(a), 0)
      return { ...group, items, total: groupTotal }
    })
    .filter(group => group.items.length > 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Accounts</h1>
        <div className="flex items-center gap-2">
          {/* modal={false} so opening a Dialog from a menu item doesn't leave pointer-events locked */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" disabled={isRefreshing} aria-label="More actions">
                <EllipsisVerticalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setImportModalOpen(true)}>
                <UploadIcon />
                Import CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={openCreate} disabled={isRefreshing}>
            <PlusIcon />
            New
          </Button>
        </div>
      </div>

      {isRefreshing
        ? <AccountsSkeleton count={Math.max(accounts.length, 1)} />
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
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                {/* Summary */}
                <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-4">
                  <div className="flex flex-col gap-2">
                    <p className="text-sm text-muted-foreground">
                      Total across {accounts.length} account{accounts.length === 1 ? '' : 's'}
                    </p>
                    <p className="flex items-baseline gap-2">
                      <span className="text-base font-medium text-muted-foreground">{currencyCode}</span>
                      <span className={cn('text-4xl font-bold tracking-tight tabular-nums', total < 0 && 'text-destructive')}>
                        {formatNumber(total)}
                      </span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-muted/50 p-3">
                      <p className="text-xs text-muted-foreground">In fiat</p>
                      <p className="truncate text-lg font-bold tabular-nums">
                        {currencyCode} {formatNumber(fiatTotal)}
                      </p>
                    </div>
                    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-muted/50 p-3">
                      <p className="text-xs text-muted-foreground">In crypto</p>
                      <p className="truncate text-lg font-bold tabular-nums">
                        USD {formatNumber(cryptoTotal)}
                      </p>
                    </div>
                  </div>

                  {refCurrency && refRate != null && refCurrency.symbol.toUpperCase() !== currencyCode && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <RefreshCwIcon className="size-3.5 shrink-0" />
                      <span className="min-w-0">
                        1 {refCurrency.symbol} ={' '}
                        <span className="font-semibold text-foreground tabular-nums">{formatNumber(refRate)} {currencyCode}</span>
                        {refCurrency.updated_at && (
                          <span suppressHydrationWarning>
                            {' · updated '}
                            {formatDistanceToNowStrict(new Date(refCurrency.updated_at), { addSuffix: true })}
                          </span>
                        )}
                      </span>
                    </p>
                  )}
                </section>

                {/* Groups */}
                <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
                  {groups.map(group => (
                    <section key={group.type} className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-3 px-1 text-sm">
                        <h2 className="flex items-center gap-2 font-semibold">
                          <span className="size-2.5 rounded-sm" style={{ backgroundColor: group.color }} />
                          {group.label}
                        </h2>
                        <span className={cn('text-muted-foreground tabular-nums', group.total < 0 && 'text-destructive')}>
                          {currencyCode} {formatNumber(group.total)}
                        </span>
                      </div>
                      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                        {group.items.map(account => (
                          <AccountRow
                            key={account.id}
                            account={account}
                            balance={balanceOf(account)}
                            converted={isMainCurrency(account) ? null : `≈ ${currencyCode} ${formatNumber(toMain(account))}`}
                            color={group.color}
                            Icon={group.icon}
                            onEdit={() => openEdit(account)}
                            onDelete={() => setAccountToDelete(account)}
                            disabled={isDeleting}
                          />
                        ))}
                      </ul>
                    </section>
                  ))}

                  {emptyCount > 0 && (
                    <Button variant="ghost" className="self-center text-muted-foreground" onClick={() => setShowEmpty(v => !v)}>
                      {showEmpty
                        ? `Hide ${emptyCount} empty account${emptyCount === 1 ? '' : 's'}`
                        : `Show ${emptyCount} empty account${emptyCount === 1 ? '' : 's'}`}
                    </Button>
                  )}
                </div>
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

      <Dialog open={accountToDelete != null} onOpenChange={open => !open && setAccountToDelete(null)}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete
              {' '}
              <strong>{accountToDelete?.name}</strong>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAccountToDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface AccountRowProps {
  account: Account
  balance: number
  converted: string | null
  color: string
  Icon: typeof WalletIcon
  onEdit: () => void
  onDelete: () => void
  disabled?: boolean
}

function AccountRow({ account, balance, converted, color, Icon, onEdit, onDelete, disabled }: AccountRowProps) {
  const symbol = account.currencies?.symbol ?? ''
  const subtitle = account.type === 'wallet' ? ['Wallet', symbol].filter(Boolean).join(' · ') : symbol

  return (
    <li
      className={cn(
        'group relative flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30',
        'has-[a:focus-visible]:bg-muted/30',
        disabled && 'pointer-events-none opacity-60'
      )}
    >
      <div
        className="flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5"
        style={{ backgroundColor: tint(color), color }}
      >
        <Icon />
      </div>
      <div className="min-w-0 flex-1">
        <Link
          href={`/dashboard/accounts/${account.slug}`}
          className="block truncate font-semibold leading-tight outline-none after:absolute after:inset-0"
        >
          {account.name}
        </Link>
        {subtitle && <p className="mt-1 truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="shrink-0 text-right">
        <p className={cn('font-bold tabular-nums', balance < 0 && 'text-destructive')}>{formatNumber(balance)}</p>
        {converted && <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">{converted}</p>}
      </div>
      <div className="relative z-10 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 md:has-[[data-state=open]]:opacity-100">
        <RowActions label="account" onEdit={onEdit} onDelete={onDelete} disabled={disabled} menuOnly />
      </div>
      <ChevronRightIcon className="-ml-2 size-4 shrink-0 text-muted-foreground" />
    </li>
  )
}

function AccountsSkeleton({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      </div>
      <div className="divide-y divide-border rounded-2xl border border-border bg-card lg:col-span-2">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3.5">
            <Skeleton className="size-11 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
