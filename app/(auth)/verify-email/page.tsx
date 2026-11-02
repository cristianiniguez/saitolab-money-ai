'use client'

import { Suspense, useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { verifyEmailAction } from '@/app/(main)/auth/actions'
import { verifyEmailSchema, type VerifyEmailValues } from '@/lib/schemas/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { AuthFieldError, AuthFooter, AuthHeading, authInputClassName } from '../components/auth-ui'

function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<VerifyEmailValues>({
    defaultValues: { email: searchParams.get('email') ?? '', otp: '' },
    resolver: zodResolver(verifyEmailSchema)
  })

  const email = form.watch('email')

  const onSubmit = (data: VerifyEmailValues) => {
    setServerError(null)
    startTransition(async () => {
      const res = await verifyEmailAction(data)
      if (res.success) {
        router.push('/dashboard')
      }
      else {
        setServerError(res.error || 'Failed to verify email. Please check your code.')
      }
    })
  }

  return (
    <>
      <AuthHeading
        title="Check your email"
        description={(
          <>
            We sent a 6-digit code to
            {' '}
            <span className="font-semibold text-foreground">{email || 'your email address'}</span>
            .
          </>
        )}
      />

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field className="gap-2">
              <FieldLabel htmlFor="email" className="font-semibold">Email</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={fieldState.invalid}
                className={authInputClassName}
              />
              <AuthFieldError message={fieldState.error?.message} />
            </Field>
          )}
        />

        <Controller
          name="otp"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field className="gap-2">
              <FieldLabel htmlFor="otp" className="font-semibold">Verification code</FieldLabel>
              <Input
                {...field}
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                aria-invalid={fieldState.invalid}
                className={cn(authInputClassName, 'text-center font-mono text-xl tracking-[0.5em] md:text-xl')}
              />
              <AuthFieldError message={fieldState.error?.message} />
            </Field>
          )}
        />

        <Button
          type="submit"
          disabled={isPending}
          className="h-12 w-full rounded-xl text-base font-semibold"
        >
          {isPending ? 'Verifying…' : 'Verify and sign in'}
        </Button>
      </form>

      <AuthFooter text="Used the wrong email?" linkText="Start over" href="/sign-up" />
    </>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <VerifyEmailForm />
    </Suspense>
  )
}
