/**
 * Finvera Landing Page  –  /
 *
 * Server component with two lightweight client islands:
 *   - SiteNav  (sticky header with mobile menu toggle)
 *   - MobileMenuPortal  (mobile drawer)
 *
 * No external dependencies added. Uses the Step 0 design tokens.
 * Dashboard showcase data is clearly illustrative.
 */

import Image from 'next/image'
import Link from 'next/link'
import { SiteNav } from '@/components/site/SiteNav'
import { DashboardPreview } from '@/components/site/DashboardPreview'

export const metadata = {
  title: 'Finvera — Take control of your finances',
  description:
    'Finvera is a personal finance application for tracking income, expenses, accounts, and financial health — built for clarity, not complexity.',
}

// ─── Feature data ────────────────────────────────────────────────────────────

const FEATURES = [
  {
    index: '01',
    title: 'Every transaction, clearly recorded',
    body: 'Log income, expenses, and transfers with categories, tags, and notes. Filter and search across your full history. Export to Excel whenever you need it.',
  },
  {
    index: '02',
    title: 'Accounts and balances in one view',
    body: 'Manage multiple bank accounts, wallets, and credit cards. Track assets and liabilities separately. See your net position at a glance.',
  },
  {
    index: '03',
    title: 'Insights that surface real patterns',
    body: 'Monthly trend charts, category breakdowns, and period comparisons show where your money actually goes — without noise or unnecessary complexity.',
  },
  {
    index: '04',
    title: 'Scheduled transactions, automated',
    body: 'Set up recurring income and expenses once. Finvera tracks what\'s next so nothing falls through the gaps.',
  },
]

// ─── Stat strip ──────────────────────────────────────────────────────────────

const STATS = [
  { value: 'Multi-currency', label: 'IDR, USD, EUR, SGD and more' },
  { value: 'Real-time',      label: 'Exchange rate conversion' },
  { value: 'Full history',   label: 'Unlimited transaction records' },
]

// ─── Page ────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <SiteNav />

      <main>
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <section className="pt-24 pb-16 md:pt-32 md:pb-24 px-6 md:px-10 lg:px-16 max-w-[1360px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">

            {/* Left — headline + CTAs */}
            <div className="flex flex-col justify-start">

              {/* Eyebrow */}
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-faint mb-6">
                Personal Finance
              </p>

              {/* Display headline — serif for weight and character */}
              <h1 className="font-display text-[2.75rem] leading-[1.08] tracking-[-0.02em] text-ink md:text-[3.5rem] lg:text-[4rem] xl:text-[4.5rem] mb-8">
                Know exactly<br />
                where your<br />
                money goes.
              </h1>

              {/* Supporting line — IBM Plex Sans, calm */}
              <p className="text-base md:text-lg text-ink-muted leading-relaxed max-w-sm mb-10">
                Finvera is a personal finance workspace for people who want clarity over their income, expenses, and financial health — without the noise.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 h-12 px-7 bg-ink text-surface text-sm font-semibold rounded-lg border border-ink hover:bg-ink/90 transition-colors"
                >
                  Get Started
                </Link>
                <Link
                  href="/auth/signin"
                  className="inline-flex items-center gap-2 h-12 px-7 bg-transparent text-ink text-sm font-semibold rounded-lg border border-hairline hover:border-ink/30 hover:bg-ink/[0.025] transition-colors"
                >
                  Sign In
                </Link>
              </div>

              {/* Trust note */}
              <p className="mt-8 text-xs text-ink-faint">
                Free to use. Your data stays your own.
              </p>
            </div>

            {/* Right — illustrative dashboard preview */}
            <div className="relative lg:mt-4">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* ── Hairline divider ─────────────────────────────────────────────── */}
        <div className="border-t border-hairline mx-6 md:mx-10 lg:mx-16" />

        {/* ── Stat strip ───────────────────────────────────────────────────── */}
        <section className="px-6 md:px-10 lg:px-16 max-w-[1360px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-hairline">
            {STATS.map((s) => (
              <div key={s.value} className="py-8 px-0 sm:px-10 first:pl-0 last:pr-0">
                <p className="font-display text-2xl text-ink mb-1">{s.value}</p>
                <p className="text-sm text-ink-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Hairline divider ─────────────────────────────────────────────── */}
        <div className="border-t border-hairline mx-6 md:mx-10 lg:mx-16" />

        {/* ── Manifesto strip ──────────────────────────────────────────────── */}
        <section className="px-6 md:px-10 lg:px-16 max-w-[1360px] mx-auto py-16 md:py-24">
          <p className="font-display text-[1.75rem] md:text-[2.5rem] lg:text-[3rem] leading-[1.12] tracking-[-0.02em] text-ink max-w-3xl">
            Most people don&rsquo;t lack financial discipline — they lack a clear picture. Finvera gives you that picture.
          </p>
        </section>

        {/* ── Hairline divider ─────────────────────────────────────────────── */}
        <div className="border-t border-hairline mx-6 md:mx-10 lg:mx-16" />

        {/* ── Features ─────────────────────────────────────────────────────── */}
        <section className="px-6 md:px-10 lg:px-16 max-w-[1360px] mx-auto py-16 md:py-24">

          {/* Section label */}
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-faint mb-10 md:mb-16">
            What it does
          </p>

          {/* Features — editorial list, not card grid */}
          <div className="divide-y divide-hairline">
            {FEATURES.map((f) => (
              <div
                key={f.index}
                className="grid grid-cols-1 md:grid-cols-[6rem_1fr_1fr] gap-y-3 gap-x-10 py-8 md:py-10 items-start group"
              >
                {/* Index */}
                <span className="text-xs font-semibold text-ink-faint tracking-widest tabular-nums">
                  {f.index}
                </span>

                {/* Title */}
                <h3 className="text-base font-semibold text-ink leading-snug">
                  {f.title}
                </h3>

                {/* Body */}
                <p className="text-sm text-ink-muted leading-relaxed">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Hairline divider ─────────────────────────────────────────────── */}
        <div className="border-t border-hairline mx-6 md:mx-10 lg:mx-16" />

        {/* ── CTA section ──────────────────────────────────────────────────── */}
        <section className="px-6 md:px-10 lg:px-16 max-w-[1360px] mx-auto py-20 md:py-32">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-faint mb-6">
              Get started
            </p>
            <h2 className="font-display text-[2rem] md:text-[3rem] leading-[1.1] tracking-[-0.02em] text-ink mb-8">
              Start tracking in minutes,<br className="hidden md:block" /> not hours.
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 h-12 px-7 bg-ink text-surface text-sm font-semibold rounded-lg border border-ink hover:bg-ink/90 transition-colors"
              >
                Create your account
              </Link>
              <Link
                href="/auth/signin"
                className="inline-flex items-center gap-2 h-12 px-7 bg-transparent text-ink text-sm font-semibold rounded-lg border border-hairline hover:border-ink/30 hover:bg-ink/[0.025] transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-hairline px-6 md:px-10 lg:px-16 max-w-[1360px] mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 py-8">
          {/* Logo + copyright */}
          <div className="flex items-center gap-4">
            <Image
              src="/image/logo-black.png"
              alt="Finvera"
              width={80}
              height={28}
              className="h-7 w-auto dark:hidden object-contain"
            />
            <Image
              src="/image/logo-white.png"
              alt="Finvera"
              width={80}
              height={28}
              className="h-7 w-auto hidden dark:block object-contain"
            />
            <span className="text-xs text-ink-faint">
              © {new Date().getFullYear()} Finvera
            </span>
          </div>

          {/* Footer links */}
          <nav className="flex items-center gap-6">
            <Link href="/auth/signin" className="text-xs text-ink-muted hover:text-ink transition-colors">
              Sign In
            </Link>
            <Link href="/auth/signup" className="text-xs text-ink-muted hover:text-ink transition-colors">
              Get Started
            </Link>
            <Link href="/desktop/overview" className="text-xs text-ink-muted hover:text-ink transition-colors">
              Dashboard
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
