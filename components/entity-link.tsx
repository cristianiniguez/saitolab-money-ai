import { Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export type EntityType = 'accounts' | 'categories' | 'contacts'

export interface EntityRef {
  name: string
  slug?: string | null
}

interface EntityLinkProps {
  type: EntityType
  entity?: EntityRef | null
  fallback?: ReactNode
  className?: string
}

export function entityHref(type: EntityType, slug: string) {
  return `/dashboard/${type}/${slug}`
}

export function EntityLink({ type, entity, fallback = '—', className }: EntityLinkProps) {
  if (!entity?.name) return <>{fallback}</>
  if (!entity.slug) return <>{entity.name}</>

  return (
    <Link
      href={entityHref(type, entity.slug)}
      className={cn('underline-offset-4 hover:text-foreground hover:underline', className)}
    >
      {entity.name}
    </Link>
  )
}

/** Joins non-empty nodes with a separator (e.g. ' · '), for inline metadata lines. */
export function joinNodes(nodes: ReactNode[], separator: ReactNode = ' · ') {
  const items = nodes.filter(n => n !== null && n !== undefined && n !== false && n !== '')
  return items.map((node, i) => (
    <Fragment key={i}>
      {i > 0 && separator}
      {node}
    </Fragment>
  ))
}
