'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signInAction } from '@/app/(main)/auth/actions'
import { signInSchema, type SignInValues } from '@/lib/schemas/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  AuthDivider,
  AuthFieldError,
  AuthFooter,
  AuthHeading,
  authInputClassName,
  GoogleButton,
  PasswordInput
} from '../components/auth-ui'

export default function SignInPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<SignInValues>({
    defaultValues: { email: '', password: '', remember: true },
    resolver: zodResolver(signInSchema)
  })

  const onSubmit = (data: SignInValues) => {
    setServerError(null)
    startTransition(async () => {
      const res = await signInAction(data)
      if (res.success) {
        router.push('/dashboard')
      }
      else {
        if (res.requireVerification) {
          router.push(`/verify-email?email=${encodeURIComponent(data.email)}`)
        }
        else {
          setServerError(res.error || 'Failed to sign in')
        }
      }
    })
  }

  return (
    <>
      <AuthHeading title="Welcome back" description="Sign in to see your balances." />

      <GoogleButton />

      <AuthDivider>or with email</AuthDivider>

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
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field className="gap-2">
              <FieldLabel htmlFor="password" className="font-semibold">Password</FieldLabel>
              <PasswordInput
                {...field}
                id="password"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={fieldState.invalid}
              />
              <AuthFieldError message={fieldState.error?.message} />
            </Field>
          )}
        />

        <Controller
          name="remember"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal" className="gap-3">
              <Checkbox
                id="remember"
                checked={field.value}
                onCheckedChange={checked => field.onChange(checked === true)}
                onBlur={field.onBlur}
                className="size-5 rounded-md"
              />
              <FieldLabel htmlFor="remember" className="font-normal">
                Keep me signed in on this device
              </FieldLabel>
            </Field>
          )}
        />

        <Button
          type="submit"
          disabled={isPending}
          className="h-12 w-full rounded-xl text-base font-semibold"
        >
          {isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <AuthFooter text="New to SaitoLab Money?" linkText="Create an account" href="/sign-up" />
    </>
  )
}
