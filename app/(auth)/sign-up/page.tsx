'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signUpAction } from '@/app/(main)/auth/actions'
import { signUpSchema, type SignUpValues } from '@/lib/schemas/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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

export default function SignUpPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<SignUpValues>({
    defaultValues: { email: '', name: '', password: '' },
    resolver: zodResolver(signUpSchema)
  })

  const onSubmit = (data: SignUpValues) => {
    setServerError(null)
    startTransition(async () => {
      const res = await signUpAction(data)
      if (res.success) {
        if (res.requireVerification) {
          router.push(`/verify-email?email=${encodeURIComponent(data.email)}`)
        }
        else if (res.redirect) {
          router.push(res.redirect)
        }
      }
      else {
        setServerError(res.error || 'Failed to sign up')
      }
    })
  }

  return (
    <>
      <AuthHeading title="Create your account" description="Start tracking your money in minutes." />

      <GoogleButton />

      <AuthDivider>or with email</AuthDivider>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field className="gap-2">
              <FieldLabel htmlFor="name" className="font-semibold">Full name</FieldLabel>
              <Input
                {...field}
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Kylo Ren"
                aria-invalid={fieldState.invalid}
                className={authInputClassName}
              />
              <AuthFieldError message={fieldState.error?.message} />
            </Field>
          )}
        />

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
                autoComplete="new-password"
                placeholder="At least 6 characters"
                aria-invalid={fieldState.invalid}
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
          {isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <AuthFooter text="Already have an account?" linkText="Sign in" href="/sign-in" />
    </>
  )
}
