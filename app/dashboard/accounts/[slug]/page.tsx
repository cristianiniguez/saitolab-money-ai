import { notFound, redirect } from 'next/navigation'
import { getCurrentUser, getAccessToken, createInsForgeServerClient } from '@/lib/insforge/server'
import { type Account } from '@/lib/schemas/accounts'
import { type Transaction } from '@/lib/schemas/transactions'
import { type Transfer } from '@/lib/schemas/transfers'
import { type Loan } from '@/lib/schemas/loans'
import { type Category } from '@/lib/schemas/categories'
import { type Contact } from '@/lib/schemas/contacts'
import { buildActivityFeed, sumActivity } from '@/lib/activity'
import { fetchAll, pageRange, parsePage } from '@/lib/pagination'
import { BackLink } from '@/components/back-link'
import { AccountDetailClient } from './account-detail-client'

interface AccountDetailPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function AccountDetailPage({ params, searchParams }: AccountDetailPageProps) {
  const { slug } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const token = await getAccessToken()
  const insforge = createInsForgeServerClient(token!)

  const { data: account } = await insforge.database
    .from('accounts')
    .select('*, currencies(id, name, symbol, rate_usd)')
    .eq('slug', slug)
    .eq('user_id', user.id)
    .single()

  if (!account) notFound()

  const accountId = (account as Account).id

  // The balance needs every movement of the account, so load all of them (not just one page).
  const [
    transactions,
    transfers,
    loans,
    { data: accounts },
    { data: categories },
    { data: contacts },
    { data: userSettings }
  ] = await Promise.all([
    fetchAll<Transaction>((from, to) => insforge.database
      .from('transactions')
      .select('*, accounts(name, slug), categories(name, slug)', { count: 'exact' })
      .eq('account_id', accountId)
      .eq('user_id', user.id)
      .order('id')
      .range(from, to)),
    fetchAll<Transfer>((from, to) => insforge.database
      .from('transfers')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .or(`from_account_id.eq.${accountId},to_account_id.eq.${accountId}`)
      .order('id')
      .range(from, to)),
    fetchAll<Loan>((from, to) => insforge.database
      .from('loans')
      .select('*, contacts(name, slug), accounts(name, slug)', { count: 'exact' })
      .eq('account_id', accountId)
      .eq('user_id', user.id)
      .order('id')
      .range(from, to)),
    insforge.database
      .from('accounts')
      .select('*')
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
      .select('main_currency_id, currencies(symbol, slug, rate_usd)')
      .eq('user_id', user.id)
      .limit(1)
  ])

  type MainCurrencyRow = { main_currency_id: string | null, currencies: { symbol: string, slug: string, rate_usd: number } | null }
  const settingsRow = (userSettings as MainCurrencyRow[] | null)?.[0]
  const mainCurrency = settingsRow?.currencies ?? null
  const mainCurrencyId = settingsRow?.main_currency_id ?? null

  const accountList = (accounts as Account[]) ?? []
  const accountRefs = new Map(accountList.map(a => [a.id, { name: a.name, slug: a.slug }]))

  const feedItems = buildActivityFeed(transactions, transfers, loans, accountId, accountRefs)

  const balance = Number((account as Account).initial_amount ?? 0) + sumActivity(feedItems)
  const page = parsePage((await searchParams).page, feedItems.length)
  const { from, to } = pageRange(page)
  const pageItems = feedItems.slice(from, to + 1)

  return (
    <div className="flex flex-col flex-1 bg-muted/20 font-sans p-8">
      <main className="w-full max-w-5xl mx-auto py-8">
        <BackLink href="/dashboard/accounts" label="Accounts" />
        <AccountDetailClient
          account={account as Account}
          balance={balance}
          items={pageItems}
          page={page}
          totalItems={feedItems.length}
          accounts={accountList}
          categories={(categories as Category[]) ?? []}
          contacts={(contacts as Contact[]) ?? []}
          mainCurrency={mainCurrency}
          mainCurrencyId={mainCurrencyId}
        />
      </main>
    </div>
  )
}
