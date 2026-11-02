import { getAccessToken, createInsForgeServerClient, getCurrentUser } from '@/lib/insforge/server'
import { redirect } from 'next/navigation'
import { ArrowDownLeftIcon, ArrowUpRightIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react'
import { computeAccountBalances, computeBalanceHistory } from '@/lib/balances'
import { convertCurrency } from '@/lib/utils/currency'
import { cn } from '@/lib/utils'
import { EntityLink, type EntityRef } from '@/components/entity-link'
import { type Account, type AccountType } from '@/lib/schemas/accounts'
import { type Category } from '@/lib/schemas/categories'
import { type Contact } from '@/lib/schemas/contacts'
import { BalanceHistoryChart } from './components/balance-history-chart'
import { QuickActions } from './components/quick-actions'
import {
  MoneyBreakdown,
  RecentActivity,
  TopSpending,
  formatNumber,
  type MoneyGroup,
  type RecentItem,
  type SpendingItem
} from './components/dashboard-sections'

const ACCOUNT_GROUPS: Record<AccountType, { label: string, noun: string, color: string }> = {
  crypto: { label: 'Crypto', noun: 'account', color: 'var(--chart-5)' },
  bank: { label: 'Banks', noun: 'account', color: 'var(--chart-3)' },
  wallet: { label: 'Cash', noun: 'account', color: 'var(--chart-1)' }
}

const RECENT_LIMIT = 5
const TOP_SPENDING_LIMIT = 3

type TxRow = {
  id: string
  name: string
  amount: number
  type: string
  account_id: string
  date: string
  created_at: string
  category_id: string | null
  categories: { name: string, slug: string } | null
}
type TransferRow = {
  id: string
  name: string
  amount: number
  to_amount: number
  from_account_id: string
  to_account_id: string
  date: string
  created_at: string
}
type LoanRow = {
  id: string
  description: string
  amount: number
  direction: string
  account_id: string | null
  date: string
  created_at: string
  contacts: { name: string, slug: string } | null
}
type AccountRow = Account & { currencies: { rate_usd: number } | null }

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const token = await getAccessToken()
  const insforge = createInsForgeServerClient(token!)

  const [
    { data: transactions },
    { data: transfers },
    { data: loans },
    { data: accounts },
    { data: categories },
    { data: contacts },
    { data: userSettings }
  ] = await Promise.all([
    insforge.database
      .from('transactions')
      .select('id, name, amount, type, account_id, date, created_at, category_id, categories(name, slug)')
      .eq('user_id', user.id),
    insforge.database
      .from('transfers')
      .select('id, name, amount, to_amount, from_account_id, to_account_id, date, created_at')
      .eq('user_id', user.id),
    insforge.database
      .from('loans')
      .select('id, description, amount, direction, account_id, date, created_at, contacts(name, slug)')
      .eq('user_id', user.id),
    insforge.database
      .from('accounts')
      .select('*, currencies(id, name, symbol, rate_usd)')
      .eq('user_id', user.id),
    insforge.database
      .from('categories')
      .select('*')
      .eq('user_id', user.id),
    insforge.database
      .from('contacts')
      .select('*')
      .eq('user_id', user.id),
    insforge.database
      .from('user_settings')
      .select('main_currency_id, currencies(symbol, slug, type, rate_usd)')
      .eq('user_id', user.id)
      .limit(1)
  ])

  const settingsRow = (userSettings as {
    main_currency_id: string | null
    currencies: { symbol: string, slug: string, type: string, rate_usd: number } | null
  }[] | null)?.[0]
  const currencyRow = settingsRow?.currencies
  const isFiat = currencyRow?.type === 'fiat'
  const currencyCode = isFiat ? currencyRow.slug.toUpperCase() : 'USD'
  // rate_usd = units of a currency per 1 USD; non-fiat preferences fall back to USD (rate 1).
  const targetRate = isFiat ? Number(currencyRow.rate_usd) : 1

  const txList = (transactions ?? []) as unknown as TxRow[]
  const transferList = (transfers ?? []) as unknown as TransferRow[]
  const acctList = (accounts ?? []) as unknown as AccountRow[]
  const accountsById = new Map(acctList.map(a => [a.id, a]))

  // Multiplier converting each account's currency into the user's currency.
  const factors: Record<string, number> = Object.fromEntries(
    acctList.map(acct => {
      const rate = Number(acct.currencies?.rate_usd)
      return [acct.id, rate > 0 ? convertCurrency(1, rate, targetRate) : 1]
    })
  )
  const convert = (accountId: string, amount: number) => Number(amount) * (factors[accountId] ?? 1)

  // Loans are recorded in the user's main currency, so express them in each account's currency
  // before the per-account math; `convert` then maps them back to the display currency.
  const mainRate = Number(currencyRow?.rate_usd)
  const loanFactor = mainRate > 0 ? convertCurrency(1, mainRate, targetRate) : 1
  const rawLoans = (loans ?? []) as unknown as LoanRow[]
  const loanList = rawLoans.map(loan => ({
    ...loan,
    amount: loan.account_id ? Number(loan.amount) * loanFactor / (factors[loan.account_id] ?? 1) : Number(loan.amount)
  }))

  const balances = computeAccountBalances(acctList, txList, transferList, loanList)
  const balanceHistory = computeBalanceHistory(acctList, txList, transferList, loanList, 365, factors)

  // ---------- Net worth ----------
  const netWorth = acctList.reduce((sum, acct) => sum + convert(acct.id, balances[acct.id] ?? 0), 0)
  const monthAgoBalance = balanceHistory.at(-31)?.balance ?? 0
  const netChange = netWorth - monthAgoBalance
  const windowStart = balanceHistory.at(-30)?.date ?? ''

  let moneyIn = 0
  let moneyOut = 0
  for (const tx of txList) {
    if (tx.date.slice(0, 10) < windowStart) continue
    if (tx.type === 'income') moneyIn += convert(tx.account_id, tx.amount)
    else moneyOut += convert(tx.account_id, tx.amount)
  }

  // ---------- Where your money is ----------
  const groupTotals = new Map<AccountType, { count: number, total: number }>()
  for (const acct of acctList) {
    const bucket = groupTotals.get(acct.type) ?? { count: 0, total: 0 }
    bucket.count += 1
    bucket.total += convert(acct.id, balances[acct.id] ?? 0)
    groupTotals.set(acct.type, bucket)
  }
  const moneyGroups: MoneyGroup[] = [...groupTotals.entries()]
    .filter(([type]) => type in ACCOUNT_GROUPS)
    .map(([type, { count, total }]) => ({ key: type, count, total, ...ACCOUNT_GROUPS[type] }))
    .sort((a, b) => b.total - a.total)

  // ---------- Top spending (current month) ----------
  const monthPrefix = new Date().toISOString().slice(0, 7)
  const spending = new Map<string, SpendingItem>()
  let monthSpend = 0
  for (const tx of txList) {
    if (tx.type !== 'expense' || !tx.date.startsWith(monthPrefix)) continue
    const amount = convert(tx.account_id, tx.amount)
    const key = tx.category_id ?? 'uncategorized'
    const item = spending.get(key) ?? { key, category: tx.categories, amount: 0 }
    item.amount += amount
    spending.set(key, item)
    monthSpend += amount
  }
  const topSpending = [...spending.values()].sort((a, b) => b.amount - a.amount).slice(0, TOP_SPENDING_LIMIT)

  // ---------- Recent activity ----------
  const accountRef = (id: string | null): EntityRef | null => {
    const acct = id ? accountsById.get(id) : undefined
    return acct ? { name: acct.name, slug: acct.slug } : null
  }
  const accountLink = (id: string | null) => {
    const ref = accountRef(id)
    return ref ? <EntityLink key={`acct-${id}`} type="accounts" entity={ref} /> : null
  }

  const recent: (RecentItem & { createdAt: string })[] = [
    ...txList.map(tx => ({
      id: tx.id,
      kind: (tx.type === 'income' ? 'income' : 'expense') as RecentItem['kind'],
      name: tx.name,
      date: tx.date,
      createdAt: tx.created_at,
      amount: convert(tx.account_id, tx.amount),
      meta: [
        accountLink(tx.account_id),
        tx.categories ? <EntityLink key="cat" type="categories" entity={tx.categories} /> : null
      ]
    })),
    ...transferList.map(t => ({
      id: t.id,
      kind: 'transfer' as const,
      name: t.name,
      date: t.date,
      createdAt: t.created_at,
      amount: convert(t.from_account_id, t.amount),
      meta: [
        <span key="route">
          {accountLink(t.from_account_id) ?? '—'} → {accountLink(t.to_account_id) ?? '—'}
        </span>
      ]
    })),
    ...rawLoans.map(l => ({
      id: l.id,
      kind: (l.direction === 'lent' ? 'lent' : 'borrowed') as RecentItem['kind'],
      name: l.description || (l.direction === 'lent' ? 'Loan lent' : 'Loan borrowed'),
      date: l.date,
      createdAt: l.created_at,
      amount: Number(l.amount) * loanFactor,
      meta: [
        l.contacts ? <EntityLink key="contact" type="contacts" entity={l.contacts} /> : null,
        accountLink(l.account_id)
      ]
    }))
  ]
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1
      return a.createdAt < b.createdAt ? 1 : -1
    })
    .slice(0, RECENT_LIMIT)

  const TrendIcon = netChange < 0 ? TrendingDownIcon : TrendingUpIcon

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 auto-rows-min grid-cols-1 gap-4 p-4 md:p-6 lg:grid-cols-3">
      {/* Net worth + quick actions */}
      <div className="flex min-w-0 flex-col gap-4">
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Net worth</p>
            <p className="flex items-baseline gap-2">
              <span className="text-base font-medium text-muted-foreground">{currencyCode}</span>
              <span className={cn('text-4xl font-bold tracking-tight tabular-nums', netWorth < 0 && 'text-destructive')}>
                {formatNumber(netWorth)}
              </span>
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold tabular-nums',
                  netChange < 0 ? 'bg-destructive/15 text-destructive' : 'bg-primary/15 text-primary'
                )}
              >
                <TrendIcon className="size-3.5" />
                {netChange >= 0 ? '+' : '−'}{formatNumber(Math.abs(netChange))}
              </span>
              <span className="text-muted-foreground">vs. 30 days ago</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5 rounded-xl bg-muted/50 p-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="flex size-5 items-center justify-center rounded-md bg-primary/15 text-primary">
                  <ArrowDownLeftIcon className="size-3.5" />
                </span>
                Money in
              </p>
              <p className="truncate text-lg font-bold tabular-nums">{formatNumber(moneyIn)}</p>
            </div>
            <div className="flex flex-col gap-1.5 rounded-xl bg-muted/50 p-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="flex size-5 items-center justify-center rounded-md bg-destructive/15 text-destructive">
                  <ArrowUpRightIcon className="size-3.5" />
                </span>
                Money out
              </p>
              <p className="truncate text-lg font-bold tabular-nums">{formatNumber(moneyOut)}</p>
            </div>
          </div>
        </section>

        <QuickActions
          accounts={acctList}
          categories={(categories ?? []) as Category[]}
          contacts={(contacts ?? []) as Contact[]}
          mainCurrencyId={settingsRow?.main_currency_id ?? null}
        />
      </div>

      <div className="min-w-0 lg:col-span-2">
        <BalanceHistoryChart history={balanceHistory} />
      </div>

      <MoneyBreakdown groups={moneyGroups} />
      <TopSpending items={topSpending} monthTotal={monthSpend} />
      <RecentActivity items={recent} />
    </div>
  )
}
