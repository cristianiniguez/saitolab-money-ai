import { notFound, redirect } from 'next/navigation'
import { getCurrentUser, getAccessToken, createInsForgeServerClient } from '@/lib/insforge/server'
import { type Account } from '@/lib/schemas/accounts'
import { type Contact } from '@/lib/schemas/contacts'
import { type Loan } from '@/lib/schemas/loans'
import { fetchAll, pageRange, parsePage } from '@/lib/pagination'
import { BackLink } from '@/components/back-link'
import { ContactDetailClient } from './contact-detail-client'

interface ContactDetailPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function ContactDetailPage({ params, searchParams }: ContactDetailPageProps) {
  const { slug } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const token = await getAccessToken()
  const insforge = createInsForgeServerClient(token!)

  const { data: contact } = await insforge.database
    .from('contacts')
    .select('*')
    .eq('slug', slug)
    .eq('user_id', user.id)
    .single()

  if (!contact) notFound()

  const contactId = (contact as Contact).id

  // The balance needs every loan with the contact, so load all of them (not just one page).
  const [allLoans, { data: accounts }, { data: userSettings }] = await Promise.all([
    fetchAll<{ amount: number, direction: string }>((from, to) => insforge.database
      .from('loans')
      .select('amount, direction', { count: 'exact' })
      .eq('contact_id', contactId)
      .eq('user_id', user.id)
      .order('id')
      .range(from, to)),
    insforge.database
      .from('accounts')
      .select('*')
      .eq('user_id', user.id),
    insforge.database
      .from('user_settings')
      .select('main_currency_id, currencies(symbol)')
      .eq('user_id', user.id)
      .limit(1)
  ])

  // Loans are recorded in the user's main currency.
  const settingsRow = (userSettings as { main_currency_id: string | null, currencies: { symbol: string } | null }[] | null)?.[0]
  const currencySymbol = settingsRow?.currencies?.symbol ?? 'USD'
  const mainCurrencyId = settingsRow?.main_currency_id ?? null

  const balance = allLoans.reduce((sum, loan) => {
    return loan.direction === 'lent' ? sum + Number(loan.amount) : sum - Number(loan.amount)
  }, 0)

  const totalItems = allLoans.length
  const page = parsePage((await searchParams).page, totalItems)
  const { from, to } = pageRange(page)

  const { data: pageLoans } = await insforge.database
    .from('loans')
    .select('*, contacts(name, slug), accounts(name, slug)')
    .eq('contact_id', contactId)
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, to)

  return (
    <div className="flex flex-col flex-1 bg-muted/20 font-sans p-8">
      <main className="w-full max-w-5xl mx-auto py-8">
        <BackLink href="/dashboard/contacts" label="Contacts" />
        <ContactDetailClient
          contact={contact as Contact}
          balance={balance}
          loans={(pageLoans as Loan[]) ?? []}
          page={page}
          totalItems={totalItems}
          accounts={(accounts as Account[]) ?? []}
          currencySymbol={currencySymbol}
          mainCurrencyId={mainCurrencyId}
        />
      </main>
    </div>
  )
}
