export const PAGE_SIZE = 10

// Rows requested per round trip when loading a full result set.
const FETCH_CHUNK = 1000

type PageResult<T> = PromiseLike<{ data: T[] | null, count: number | null, error: unknown }>

// Loads every row of a query, page by page, so aggregates are never computed over a
// server-truncated result. `query` must select with `{ count: 'exact' }`, apply a stable
// `.order(...)` and end with `.range(from, to)`.
export async function fetchAll<T>(query: (from: number, to: number) => PageResult<T>): Promise<T[]> {
  const rows: T[] = []
  for (;;) {
    const { data, count, error } = await query(rows.length, rows.length + FETCH_CHUNK - 1)
    if (error) throw error
    if (!data || data.length === 0) break
    rows.push(...data)
    if (count == null ? data.length < FETCH_CHUNK : rows.length >= count) break
  }
  return rows
}

export function getTotalPages(totalItems: number, pageSize = PAGE_SIZE) {
  return Math.max(1, Math.ceil(totalItems / pageSize))
}

// Parses the `page` search param (1-based) and clamps it to the available pages.
export function parsePage(value: string | string[] | undefined, totalItems: number, pageSize = PAGE_SIZE) {
  const raw = Number(Array.isArray(value) ? value[0] : value)
  const page = Number.isInteger(raw) && raw > 0 ? raw : 1
  return Math.min(page, getTotalPages(totalItems, pageSize))
}

export function pageRange(page: number, pageSize = PAGE_SIZE) {
  const from = (page - 1) * pageSize
  return { from, to: from + pageSize - 1 }
}
