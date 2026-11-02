import Link from 'next/link'
import { getCurrentUser } from '@/lib/insforge/server'
import { signOutAction } from '@/app/(main)/auth/actions'
import { Button, buttonVariants } from '@/components/ui/button'
import { ModeToggle } from '@/components/theme-toggle'
import { LogoMark } from './logo'

const navLinks = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#faq', label: 'FAQ' }
]

export default async function Header() {
  const user = await getCurrentUser()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-foreground">
            <LogoMark className="size-8" />
            SaitoLab Money
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium">
          <ModeToggle />
          {user
            ? (
                <>
                  <Link href="/dashboard" className={buttonVariants({ className: 'rounded-lg font-semibold' })}>
                    Dashboard
                  </Link>
                  <form action={signOutAction}>
                    <Button
                      type="submit"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      Sign out
                    </Button>
                  </form>
                </>
              )
            : (
                <>
                  <Link href="/sign-in" className={buttonVariants({ className: 'font-semibold', variant: 'ghost' })}>
                    Sign in
                  </Link>
                  <Link href="/sign-up" className={buttonVariants({ className: 'rounded-lg font-semibold' })}>
                    Get started
                  </Link>
                </>
              )}
        </div>
      </div>
    </header>
  )
}
