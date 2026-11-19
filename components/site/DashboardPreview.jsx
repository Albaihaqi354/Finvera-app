"use client"
/**
 * DashboardPreview — illustrative product showcase for the landing page.
 *
 * Built entirely in JSX using the Finvera design language so it accurately
 * represents the product. All figures are explicitly illustrative; this
 * component never reads from any API or state.
 *
 * Visual structure mirrors the real Overview page:
 *   - Navigation chrome (sidebar strip + top bar)
 *   - Hero metric card (monthly expense/income)
 *   - Asset summary row
 *   - Three period stat cards
 *   - Sparkline bar chart
 */
import { TrendingUp, TrendingDown, Eye, LayoutDashboard, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

// ─── Illustrative data ────────────────────────────────────────────────────────

const ACCOUNTS = [
  { name: 'Main Checking', color: '#B45309', amount: 'Rp 12.400.000' },
  { name: 'Savings',       color: '#15803D', amount: 'Rp 48.750.000' },
  { name: 'Investment',    color: '#475569', amount: 'Rp 23.100.000' },
]

const TRANSACTIONS = [
  { label: 'Salary deposit',    cat: 'Income',        type: 'income',   amt: '+Rp 8.500.000',  date: 'Nov 15' },
  { label: 'Grocery store',     cat: 'Food',          type: 'expense',  amt: '-Rp 320.000',   date: 'Nov 15' },
  { label: 'Electricity bill',  cat: 'Utilities',     type: 'expense',  amt: '-Rp 215.000',   date: 'Nov 14' },
  { label: 'Freelance payment', cat: 'Income',        type: 'income',   amt: '+Rp 2.100.000', date: 'Nov 13' },
  { label: 'Transport',         cat: 'Transport',     type: 'expense',  amt: '-Rp 85.000',    date: 'Nov 13' },
]

// Simplified bar chart data — 6 months
const BARS = [
  { month: 'Jun', income: 65, expense: 48 },
  { month: 'Jul', income: 70, expense: 55 },
  { month: 'Aug', income: 60, expense: 62 },
  { month: 'Sep', income: 75, expense: 50 },
  { month: 'Oct', income: 68, expense: 44 },
  { month: 'Nov', income: 85, expense: 51 },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function BarChart() {
  const max = Math.max(...BARS.flatMap(b => [b.income, b.expense]))
  return (
    <div className="pt-3">
      <div className="flex items-end gap-1.5 h-16">
        {BARS.map((b) => (
          <div key={b.month} className="flex-1 flex items-end gap-0.5">
            <div
              className="flex-1 rounded-t-sm bg-positive/20"
              style={{ height: `${(b.income / max) * 100}%` }}
            />
            <div
              className="flex-1 rounded-t-sm bg-negative/15"
              style={{ height: `${(b.expense / max) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 mt-1.5">
        {BARS.map((b) => (
          <div key={b.month} className="flex-1 text-center">
            <span className="text-[8px] text-ink-faint">{b.month}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TxRow({ tx }) {
  const isIncome = tx.type === 'income'
  return (
    <div className="flex items-center justify-between py-2 border-b border-hairline last:border-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className={cn(
          'w-6 h-6 rounded-md flex items-center justify-center shrink-0',
          isIncome ? 'bg-positive/10' : 'bg-negative/8',
        )}>
          {isIncome
            ? <ArrowUpCircle size={12} className="text-positive" />
            : <ArrowDownCircle size={12} className="text-negative" />}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ink truncate leading-none mb-0.5">{tx.label}</p>
          <p className="text-[9px] text-ink-faint leading-none">{tx.cat}</p>
        </div>
      </div>
      <div className="text-right shrink-0 ml-2">
        <p className={cn('text-[11px] font-semibold tnum', isIncome ? 'text-positive' : 'text-negative')}>
          {tx.amt}
        </p>
        <p className="text-[9px] text-ink-faint">{tx.date}</p>
      </div>
    </div>
  )
}

// ─── Main preview ─────────────────────────────────────────────────────────────

export function DashboardPreview() {
  return (
    <div
      className="relative rounded-xl overflow-hidden border border-hairline bg-background shadow-[0_4px_32px_rgba(0,0,0,0.07)]"
      aria-hidden="true"
      role="presentation"
    >
      {/* Illustrative data label */}
      <div className="absolute top-2 right-2 z-10">
        <span className="text-[9px] font-medium text-ink-faint bg-background/90 backdrop-blur-sm border border-hairline px-1.5 py-0.5 rounded-full">
          Illustrative
        </span>
      </div>

      <div className="flex h-[480px] overflow-hidden">

        {/* ── Sidebar chrome ───────────────────────────────────────────────── */}
        <div className="w-[52px] shrink-0 bg-brand-primary border-r border-hairline flex flex-col items-center pt-3 gap-1">
          {/* Logo dot */}
          <div className="w-6 h-6 rounded-md bg-ink/10 flex items-center justify-center mb-3">
            <LayoutDashboard size={12} className="text-ink/60" />
          </div>
          {/* Nav items */}
          {[...Array(6)].map((_, i) => (
            <div key={i} className={cn(
              'w-7 h-7 rounded-lg flex items-center justify-center',
              i === 0 ? 'bg-ink/10' : '',
            )}>
              <div className={cn('rounded-sm', i === 0 ? 'w-3 h-3 bg-ink/60' : 'w-3 h-2.5 bg-ink/15')} />
            </div>
          ))}
        </div>

        {/* ── Main area ────────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Top bar */}
          <div className="h-9 border-b border-hairline bg-surface/80 flex items-center justify-between px-3 shrink-0">
            <span className="text-[10px] font-semibold text-ink-muted">Overview</span>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-ink/8 flex items-center justify-center">
                <Eye size={9} className="text-ink-muted" />
              </div>
              <div className="w-5 h-5 rounded-full bg-accent/15 flex items-center justify-center">
                <span className="text-[8px] font-bold text-accent">A</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden p-3 flex flex-col gap-2.5">

            {/* ── Row 1: Hero + Asset Summary ──────────────────────────── */}
            <div className="grid grid-cols-5 gap-2.5 shrink-0">

              {/* Hero metric card */}
              <div className="col-span-2 bg-surface border border-hairline rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-semibold text-ink-muted uppercase tracking-wider">November</span>
                  <div className="flex gap-1">
                    <span className="text-[8px] font-semibold bg-ink text-surface rounded px-1 py-0.5">Expense</span>
                    <span className="text-[8px] font-medium text-ink-faint rounded px-1 py-0.5">Income</span>
                  </div>
                </div>
                <p className="font-display text-[18px] leading-none text-negative tnum mb-0.5">
                  Rp 5,2 jt
                </p>
                <p className="text-[9px] text-ink-faint mb-2">
                  Income <span className="font-semibold text-positive">Rp 10,6 jt</span>
                </p>
                <p className="text-[9px] text-positive font-semibold">
                  +Rp 5,4 jt surplus
                </p>
              </div>

              {/* Asset summary */}
              <div className="col-span-3 bg-surface border border-hairline rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-semibold text-ink-muted uppercase tracking-wider">Assets</span>
                  <span className="text-[8px] text-ink-faint">{ACCOUNTS.length} accounts</span>
                </div>
                <div className="flex gap-3 mb-2">
                  <div>
                    <p className="text-[8px] text-ink-faint mb-0.5 uppercase tracking-wider">Total</p>
                    <p className="text-[13px] font-semibold text-ink tnum">Rp 84,2 jt</p>
                  </div>
                  <div>
                    <p className="text-[8px] text-ink-faint mb-0.5 uppercase tracking-wider">Net</p>
                    <p className="text-[13px] font-semibold text-positive tnum">+Rp 76,8 jt</p>
                  </div>
                </div>
                {/* Account chips */}
                <div className="flex flex-wrap gap-1">
                  {ACCOUNTS.map((a) => (
                    <div key={a.name} className="flex items-center gap-1 px-1.5 py-0.5 bg-base-light rounded">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: a.color }} />
                      <span className="text-[8px] font-medium text-ink-muted">{a.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Row 2: Period stats + Trend chart ─────────────────────── */}
            <div className="grid grid-cols-5 gap-2.5 flex-1 min-h-0">

              {/* Period stat cards */}
              <div className="col-span-2 grid grid-rows-2 gap-2">
                {[
                  { label: 'This Month', inc: 'Rp 10,6 jt', exp: 'Rp 5,2 jt', trend: '+12%' },
                  { label: 'This Year',  inc: 'Rp 86,4 jt', exp: 'Rp 51,3 jt', trend: '+8%' },
                ].map((p) => (
                  <div key={p.label} className="bg-surface border border-hairline rounded-lg p-2.5">
                    <p className="text-[9px] font-semibold text-ink-muted mb-1.5">{p.label}</p>
                    <div className="flex gap-2.5">
                      <div>
                        <p className="text-[8px] text-ink-faint leading-none mb-0.5">Income</p>
                        <p className="text-[11px] font-semibold text-positive tnum">{p.inc}</p>
                      </div>
                      <div>
                        <p className="text-[8px] text-ink-faint leading-none mb-0.5">Expense</p>
                        <p className="text-[11px] font-semibold text-negative tnum">{p.exp}</p>
                      </div>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1">
                      <TrendingUp size={8} className="text-positive" />
                      <span className="text-[8px] font-semibold text-positive">{p.trend} vs prev</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Trend bar chart */}
              <div className="col-span-3 bg-surface border border-hairline rounded-lg p-3 flex flex-col">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] font-semibold text-ink-muted uppercase tracking-wider">6-Month Trend</span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-positive/50" />
                      <span className="text-[8px] text-ink-faint">Income</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-negative/40" />
                      <span className="text-[8px] text-ink-faint">Expense</span>
                    </div>
                  </div>
                </div>
                <div className="flex-1">
                  <BarChart />
                </div>
              </div>
            </div>

            {/* ── Row 3: Recent transactions ────────────────────────────── */}
            <div className="bg-surface border border-hairline rounded-lg p-3 shrink-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-semibold text-ink-muted uppercase tracking-wider">Recent Transactions</span>
                <span className="text-[8px] text-accent font-medium cursor-pointer">View all</span>
              </div>
              <div>
                {TRANSACTIONS.slice(0, 4).map((tx, i) => (
                  <TxRow key={i} tx={tx} />
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
