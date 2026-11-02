'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon, TagIcon, UploadIcon } from 'lucide-react'
import { type Category } from '@/lib/schemas/categories'
import { CategoryCard } from './category-card'
import { CategoryModal } from './category-modal'
import { ImportCsvModal } from './import-csv-modal'
import { Button } from '@/components/ui/button'
import { CARD_GRID_CLASS, EntityCardSkeleton } from '@/components/entity-card'

interface CategoriesClientProps {
  categories: Category[]
  balances: Record<string, number>
}

export function CategoriesClient({ categories, balances }: CategoriesClientProps) {
  const router = useRouter()
  const [isRefreshing, startRefreshTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const handleSuccess = () => {
    startRefreshTransition(() => {
      router.refresh()
    })
  }

  const openCreate = () => {
    setSelectedCategory(null)
    setModalOpen(true)
  }

  const openEdit = (category: Category) => {
    setSelectedCategory(category)
    setModalOpen(true)
  }

  const skeletonCount = Math.max(categories.length, 1)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Categories</h1>
        <div className="flex gap-2 *:flex-1 sm:*:flex-none">
          <Button variant="outline" onClick={() => setImportModalOpen(true)} disabled={isRefreshing}>
            <UploadIcon />
            Import CSV
          </Button>
          <Button onClick={openCreate} disabled={isRefreshing}>
            <PlusIcon />
            New Category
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
        : categories.length === 0
          ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-muted/20 py-20 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <TagIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">No categories yet</p>
                  <p className="text-sm text-muted-foreground">
                    Create your first category to start organizing your transactions.
                  </p>
                </div>
                <Button onClick={openCreate}>
                  <PlusIcon />
                  Create your first category
                </Button>
              </div>
            )
          : (
              <div className={CARD_GRID_CLASS}>
                {categories.map(category => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    balance={balances[category.id] ?? 0}
                    onEdit={() => openEdit(category)}
                    onSuccess={handleSuccess}
                  />
                ))}
              </div>
            )}

      <CategoryModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        category={selectedCategory}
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
