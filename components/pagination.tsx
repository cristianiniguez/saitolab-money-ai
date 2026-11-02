import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PAGE_SIZE, getTotalPages } from '@/lib/pagination'

interface PaginationProps {
  basePath: string
  page: number
  totalItems: number
  pageSize?: number
}

const pageHref = (basePath: string, page: number) => (page <= 1 ? basePath : `${basePath}?page=${page}`)

export function Pagination({ basePath, page, totalItems, pageSize = PAGE_SIZE }: PaginationProps) {
  const totalPages = getTotalPages(totalItems, pageSize)
  if (totalPages <= 1) return null

  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, totalItems)

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
      <span className="tabular-nums">
        {first}–{last} of {totalItems}
      </span>
      <div className="flex items-center gap-2">
        <span className="hidden tabular-nums sm:inline">
          Page {page} of {totalPages}
        </span>
        {page > 1
          ? (
              <Button asChild size="icon-sm" variant="outline" aria-label="Previous page">
                <Link href={pageHref(basePath, page - 1)} scroll={false}>
                  <ChevronLeftIcon />
                </Link>
              </Button>
            )
          : (
              <Button size="icon-sm" variant="outline" aria-label="Previous page" disabled>
                <ChevronLeftIcon />
              </Button>
            )}
        {page < totalPages
          ? (
              <Button asChild size="icon-sm" variant="outline" aria-label="Next page">
                <Link href={pageHref(basePath, page + 1)} scroll={false}>
                  <ChevronRightIcon />
                </Link>
              </Button>
            )
          : (
              <Button size="icon-sm" variant="outline" aria-label="Next page" disabled>
                <ChevronRightIcon />
              </Button>
            )}
      </div>
    </nav>
  )
}
