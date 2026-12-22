"use client"
import { useState, useEffect, useCallback } from 'react'
import { HeartPulse, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { api } from '@/lib/api/client'
import { useDesktop } from '@/components/desktop/DesktopProvider'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils/cn'

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n, currency = 'IDR') {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n || 0)
}

function statusConfig(status) {
  if (status === 'good')    return { color: 'text-positive', bg: 'bg-positive/10', border: 'border-positive/20', icon: TrendingUp }
  if (status === 'warning') return { color: 'text-accent',   bg: 'bg-accent/10',   border: 'border-accent/20',   icon: Minus }
  return                           { color: 'text-negative', bg: 'bg-negative/10', border: 'border-negative/20', icon: TrendingDown }
}

// ── RatioCard ─────────────────────────────────────────────────────────────────

function RatioCard({ ratio }) {
  const { color, bg, border, icon: Icon } = statusConfig(ratio.status)

  return (
    <div className={cn('bg-surface border rounded-lg p-5', border)}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium text-ink-muted">{ratio.label}</p>
        <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium', bg, border, color)}>
          <Icon size={11} />
          {ratio.status === 'good' ? 'Baik' : ratio.status === 'warning' ? 'Perhatian' : 'Perlu Perbaikan'}
        </span>
      </div>
      <p className={cn('font-display text-3xl mb-1 tnum', color)}>
        {ratio.value?.toFixed(ratio.label.includes('%') || ratio.label.includes('Rasio') ? 1 : 2)}
        {ratio.label.toLowerCase().includes('rasio') && !ratio.label.toLowerCase().includes('likuiditas') ? '%' : '×'}
      </p>
      <p className="text-xs text-ink-faint mb-2">Ideal: <span className="font-medium text-ink-muted">{ratio.ideal}</span></p>
      {ratio.note && <p className="text-xs text-ink-faint leading-relaxed">{ratio.note}</p>}
    </div>
  )
}

// ── NetWorthCard ──────────────────────────────────────────────────────────────

function NetWorthCard({ health, currency }) {
  if (!health) return null
  const isPositive = health.netWorth >= 0

  return (
    <div className="bg-surface border border-hairline rounded-lg p-6">
      <p className="text-xs font-semibold tracking-widest uppercase text-ink-faint mb-3">Nilai Kekayaan Bersih</p>
      <p className={cn('font-display text-4xl md:text-5xl tnum mb-4', isPositive ? 'text-ink' : 'text-negative')}>
        {fmt(health.netWorth, currency)}
      </p>
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-hairline">
        <div>
          <p className="text-xs text-ink-faint mb-1">Total Aset</p>
          <p className="font-semibold text-sm text-positive tnum">{fmt(health.totalAssets, currency)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-faint mb-1">Total Kewajiban</p>
          <p className="font-semibold text-sm text-negative tnum">{fmt(health.totalLiabilities, currency)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-faint mb-1">Rata-rata Pendapatan/bln</p>
          <p className="font-semibold text-sm text-ink tnum">{fmt(health.monthlyIncome, currency)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-faint mb-1">Rata-rata Pengeluaran/bln</p>
          <p className="font-semibold text-sm text-ink tnum">{fmt(health.monthlyExpense, currency)}</p>
        </div>
        <div className="col-span-2">
          <p className="text-xs text-ink-faint mb-1">Total Cicilan Aktif/bln</p>
          <p className="font-semibold text-sm text-ink tnum">{fmt(health.monthlyCicilan, currency)}</p>
          <p className="text-xs text-ink-faint mt-0.5">Dihitung dari scheduled transactions aktif</p>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function FinancialHealthPage() {
  const { currency, isLoaded } = useDesktop()
  const toast = useToast()

  const currentYear = new Date().getFullYear()
  const [year, setYear]     = useState(currentYear)
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!isLoaded) return
    setLoading(true)
    try {
      const res = await api.financialHealth.get({ year })
      setHealth(res)
    } catch (err) {
      toast.error(err.message || 'Gagal memuat data kesehatan keuangan')
    } finally { setLoading(false) }
  }, [isLoaded, year, toast])

  useEffect(() => { load() }, [load])

  const ratioList = health ? [
    health.ratios.liquidity,
    health.ratios.savings,
    health.ratios.debtToAsset,
    health.ratios.debtRepayment,
    health.ratios.solvability,
  ] : []

  const goodCount = ratioList.filter(r => r.status === 'good').length
  const overallStatus = goodCount >= 4 ? 'good' : goodCount >= 2 ? 'warning' : 'poor'
  const years = [currentYear - 1, currentYear]

  return (
    <div className="grow space-y-6 font-ibm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink">Financial Health</h1>
          <p className="text-sm text-ink-muted mt-0.5">Rasio kesehatan keuangan berdasarkan data akun dan transaksi</p>
        </div>
        <div className="flex items-center gap-1 bg-ink/5 rounded-lg p-1">
          {years.map(y => (
            <button key={y} onClick={() => setYear(y)} className={cn(
              'px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer',
              year === y ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            )}>{y}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 rounded-lg animate-shimmer"
              style={{ background: 'linear-gradient(90deg,var(--hairline) 25%,var(--hairline-strong) 37%,var(--hairline) 63%)', backgroundSize: '400% 100%' }}
            />
          ))}
        </div>
      ) : !health ? (
        <div className="text-center py-24 text-ink-faint">
          <HeartPulse size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Gagal memuat data</p>
        </div>
      ) : (
        <>
          {/* Overall status */}
          <div className={cn(
            'flex items-center gap-3 px-5 py-4 rounded-lg border',
            overallStatus === 'good'    ? 'bg-positive/5 border-positive/20' :
            overallStatus === 'warning' ? 'bg-accent/5   border-accent/20'   :
                                          'bg-negative/5  border-negative/20'
          )}>
            <HeartPulse size={22} className={
              overallStatus === 'good' ? 'text-positive' :
              overallStatus === 'warning' ? 'text-accent' : 'text-negative'
            } />
            <div>
              <p className="font-semibold text-sm text-ink">
                {overallStatus === 'good'    ? `Kesehatan keuangan baik — ${goodCount} dari ${ratioList.length} rasio dalam kondisi ideal` :
                 overallStatus === 'warning' ? `Perlu perhatian — ${goodCount} dari ${ratioList.length} rasio dalam kondisi ideal` :
                                              `Perlu perbaikan segera — hanya ${goodCount} dari ${ratioList.length} rasio dalam kondisi ideal`}
              </p>
              <p className="text-xs text-ink-muted mt-0.5">Berdasarkan data akun dan rata-rata transaksi 3 bulan terakhir</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Net Worth — full width on its own row */}
            <div className="lg:col-span-1">
              <NetWorthCard health={health} currency={currency} />
            </div>
            {/* Ratio cards */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
              {ratioList.map((r, i) => (
                <RatioCard key={i} ratio={r} />
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-ink-faint border-t border-hairline pt-4">
            * Rasio dihitung dari data yang tersedia di Finvera. Rasio Likuiditas menggunakan total saldo aset sebagai proxy kas.
            Rasio Cicilan menggunakan total scheduled transactions aktif bertipe expense.
            Untuk analisis yang lebih akurat, pastikan semua akun dan transaksi terdokumentasi dengan lengkap.
          </p>
        </>
      )}
    </div>
  )
}
