import Link from 'next/link'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ChartPie,
  ChevronDown,
  CircleDollarSign,
  Download,
  UtensilsCrossed,
  Wallet,
  Zap
} from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { GoogleButton } from '@/app/(auth)/components/auth-ui'
import { cn } from '@/lib/utils'

const features = [
  {
    description: 'Cash, banks and crypto wallets grouped by type, with one total that adds them all up.',
    icon: Wallet,
    iconClassName: 'bg-primary/10 text-primary',
    title: 'All your accounts together'
  },
  {
    description: 'Keep each account in its own currency and see every balance converted to your main one, side by side.',
    icon: CircleDollarSign,
    iconClassName: 'bg-chart-5/10 text-chart-5',
    title: 'Multi-currency, done right'
  },
  {
    description: 'One tap, type the amount, pick a category. Transfers between your accounts never count as spending.',
    icon: Zap,
    iconClassName: 'bg-chart-4/10 text-chart-4',
    title: 'Log it in seconds'
  },
  {
    description: 'Organize transactions with your own categories and see exactly where your money goes.',
    icon: ChartPie,
    iconClassName: 'bg-chart-3/10 text-chart-3',
    title: 'Categories that make sense'
  },
  {
    description: 'Keep track of who owes you and who you owe, linked to your contacts.',
    icon: ArrowLeftRight,
    iconClassName: 'bg-chart-2/10 text-chart-2',
    title: 'Loans between friends'
  },
  {
    description: 'Bring in your history from a spreadsheet, and take your data out whenever you want.',
    icon: Download,
    iconClassName: 'bg-primary/10 text-primary',
    title: 'Import and export CSV'
  }
]

const steps = [
  {
    description: 'Cash, banks and crypto wallets, each with its own currency and starting balance.',
    title: 'Add your accounts'
  },
  {
    description: 'Add expenses as they happen, or import a CSV to bring in your history at once.',
    title: 'Log or import'
  },
  {
    description: 'Net worth, balances and spending by category update the moment you save.',
    title: 'See the full picture'
  }
]

const faqs = [
  {
    answer: 'No. You add transactions yourself or import a CSV. SaitoLab Money never asks for bank passwords.',
    question: 'Do I have to connect my bank?'
  },
  {
    answer: 'Each account can use its own currency, including crypto. Pick a main currency and every balance is also shown converted to it.',
    question: 'Which currencies are supported?'
  },
  {
    answer: 'SaitoLab Money is free to use.',
    question: 'How much does it cost?'
  },
  {
    answer: 'Yes. Export your accounts, transactions, transfers, loans and contacts as CSV files at any time.',
    question: 'Can I take my data with me?'
  }
]

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-widest text-primary uppercase">{children}</p>
  )
}

function HeroPreview() {
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-4 shadow-2xl">
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="text-sm font-semibold">Last 30 days</p>
        <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
          A
        </span>
      </div>

      <div className="rounded-2xl border border-border bg-muted/40 p-4">
        <p className="text-xs text-muted-foreground">Net worth</p>
        <p className="mt-1 text-3xl font-bold tracking-tight">12,480.00</p>
        <span className="mt-2 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
          +1,320.00 this month
        </span>
        <svg viewBox="0 0 300 70" className="mt-3 h-16 w-full text-primary" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="hero-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 58 L30 54 L60 56 L90 46 L120 50 L150 40 L180 44 L210 30 L240 34 L270 22 L300 18 L300 70 L0 70 Z"
            fill="url(#hero-area)"
          />
          <path
            d="M0 58 L30 54 L60 56 L90 46 L120 50 L150 40 L180 44 L210 30 L240 34 L270 22 L300 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">Money in</p>
          <p className="font-semibold text-primary">+6,200.00</p>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">Money out</p>
          <p className="font-semibold text-destructive">-4,880.00</p>
        </div>
      </div>

      <div className="mt-3 divide-y divide-border rounded-xl border border-border bg-muted/40">
        <div className="flex items-center gap-3 p-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-chart-4/15 text-chart-4">
            <UtensilsCrossed className="size-4" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium">Groceries</p>
            <p className="text-xs text-muted-foreground">Cash · Today</p>
          </div>
          <p className="text-sm font-semibold text-destructive">-86.00</p>
        </div>
        <div className="flex items-center gap-3 p-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <ArrowDownLeft className="size-4" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium">Client payment</p>
            <p className="text-xs text-muted-foreground">Crypto wallet · Yesterday</p>
          </div>
          <p className="text-sm font-semibold text-primary">+250.00</p>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6">
      {/* Hero */}
      <section className="grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Cash, banks and crypto in one place
          </span>
          <h1 className="mt-6 text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
            Know where your
            {' '}
            <span className="text-primary">money</span>
            {' '}
            goes.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Track cash, bank accounts and crypto wallets together. Log a purchase in seconds,
            organize it by category, and see your real net worth in your main currency.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className={buttonVariants({ className: 'h-12 rounded-xl px-6 text-base font-semibold' })}
            >
              Create your account
              <ArrowRight />
            </Link>
            <GoogleButton className="w-full sm:w-auto sm:px-6" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            No bank login needed. You enter or import your own data.
          </p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <HeroPreview />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 py-16">
        <SectionLabel>Features</SectionLabel>
        <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
          Everything you need. Nothing you don&apos;t.
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(feature => (
            <div key={feature.title} className="rounded-2xl border border-border bg-card p-6">
              <span className={cn('flex size-10 items-center justify-center rounded-xl', feature.iconClassName)}>
                <feature.icon className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 py-16">
        <SectionLabel>How it works</SectionLabel>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Up and running in three steps
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className={cn('border-t-2 pt-5', index === 0 ? 'border-primary' : 'border-border')}
            >
              <p className="text-sm font-semibold text-primary">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-2 font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section id="faq" className="grid scroll-mt-20 gap-10 py-16 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionLabel>FAQ</SectionLabel>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Questions, answered</h2>
        </div>
        <div className="divide-y divide-border border-b border-border">
          {faqs.map((faq, index) => (
            <details key={faq.question} className="group py-4" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-card p-8 sm:flex-row sm:items-center sm:p-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Start tracking today.</h2>
            <p className="mt-2 text-muted-foreground">It takes about a minute to add your first account.</p>
          </div>
          <Link
            href="/sign-up"
            className={buttonVariants({ className: 'h-12 rounded-xl px-6 text-base font-semibold' })}
          >
            Create your account
            <ArrowRight />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex flex-col justify-between gap-4 border-t border-border py-8 text-sm text-muted-foreground sm:flex-row">
        <p>
          ©
          {' '}
          {new Date().getFullYear()}
          {' '}
          SaitoLab Money
        </p>
        <nav className="flex gap-6">
          <Link href="/#features" className="hover:text-foreground">Features</Link>
          <Link href="/#how-it-works" className="hover:text-foreground">How it works</Link>
          <Link href="/#faq" className="hover:text-foreground">FAQ</Link>
        </nav>
      </footer>
    </div>
  )
}
