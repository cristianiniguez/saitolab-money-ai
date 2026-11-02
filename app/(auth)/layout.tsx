import Link from 'next/link'
import { ModeToggle } from '@/components/theme-toggle'

export default function AuthLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-md flex-col px-6 py-6">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 text-lg font-bold tracking-tight text-foreground">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            S
          </span>
          SaitoLab Money
        </Link>
        <ModeToggle />
      </header>
      <main className="flex flex-1 flex-col pt-14">
        {children}
      </main>
    </div>
  )
}
