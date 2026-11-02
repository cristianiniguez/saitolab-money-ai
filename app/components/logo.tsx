import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M16 5.5v3M21.5 8.5H14a3.75 3.75 0 0 0 0 7.5h4a3.75 3.75 0 0 1 0 7.5h-7.5M16 23.5v3"
        fill="none"
        stroke="#052E1F"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
