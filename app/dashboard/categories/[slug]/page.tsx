import { notFound, redirect } from 'next/navigation'
import { getCurrentUser, getAccessToken, createInsForgeServerClient } from '@/lib/insforge/server'
import { type Category } from '@/lib/schemas/categories'
import { type Transaction } from '@/lib/schemas/transactions'
import { type Account } from '@/lib/schemas/accounts'
import { fetchAll, pageRange, parsePage } from '@/lib/pagination'
import { BackLink } from '@/components/back-link'
import { CategoryDetailClient } from './category-detail-client'

interface CategoryDetailPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function CategoryDetailPage({ params, searchParams }: CategoryDetailPageProps) {
  const { slug } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const token = await getAccessToken()
  const insforge = createInsForgeServerClient(token!)

  const { data: category } = await insforge.database
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('user_id', user.id)
    .single()

  if (!category) notFound()

  const categoryId = (category as Category).id

  // The balance needs every transaction of the category, so load all of them (not just one page).
  const [allTransactions, { data: accounts }, { data: categories }] = await Promise.all([
    fetchAll<{ amount: number, type: string }>((from, to) => insforge.database
      .from('transactions')
      .select('amount, type', { count: 'exact' })
      .eq('category_id', categoryId)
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
      .eq('user_id', user.id)
  ])

  const balance = allTransactions.reduce((sum, tx) => {
    return tx.type === 'income' ? sum + Number(tx.amount) : sum - Number(tx.amount)
  }, 0)

  const totalItems = allTransactions.length
  const page = parsePage((await searchParams).page, totalItems)
  const { from, to } = pageRange(page)

  const { data: pageTransactions } = await insforge.database
    .from('transactions')
    .select('*, accounts(name, slug, currencies(symbol)), categories(name, slug)')
    .eq('category_id', categoryId)
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, to)

  return (
    <div className="flex flex-col flex-1 bg-muted/20 font-sans p-8">
      <main className="w-full max-w-5xl mx-auto py-8">
        <BackLink href="/dashboard/categories" label="Categories" />
        <CategoryDetailClient
          category={category as Category}
          balance={balance}
          transactions={(pageTransactions as Transaction[]) ?? []}
          page={page}
          totalItems={totalItems}
          accounts={(accounts as Account[]) ?? []}
          categories={(categories as Category[]) ?? []}
        />
      </main>
    </div>
  )
}
