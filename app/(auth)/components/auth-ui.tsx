'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { createInsForgeClient } from '@/lib/insforge/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export const authInputClassName = 'h-12 rounded-xl px-4 text-base md:text-base'

export function AuthHeading({ description, title }: { description: React.ReactNode, title: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">{description}</p>
    </div>
  )
}

export function GoogleButton({ className }: { className?: string }) {
  const handleClick = () => {
    const insforge = createInsForgeClient()
    insforge.auth.signInWithOAuth({
      provider: 'google',
      redirectTo: window.location.origin + '/auth/callback'
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={cn('h-12 w-full gap-3 rounded-xl text-base font-semibold', className)}
      onClick={handleClick}
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
      </svg>
      Continue with Google
    </Button>
  )
}

export function AuthDivider({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function PasswordInput({ className, ...props }: Omit<React.ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        className={cn(authInputClassName, 'pr-12', className)}
      />
      <button
        type="button"
        onClick={() => setVisible(v => !v)}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
      >
        {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  )
}

export function AuthFieldError({ message }: { message?: string }) {
  if (!message) return null

  return (
    <p role="alert" className="flex items-center gap-1.5 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

export function AuthFooter({ href, linkText, text }: { href: string, linkText: string, text: string }) {
  return (
    <p className="mt-auto pt-12 text-center text-sm text-muted-foreground">
      {text}
      {' '}
      <Link href={href} className="font-semibold text-primary hover:underline underline-offset-4">
        {linkText}
      </Link>
    </p>
  )
}
