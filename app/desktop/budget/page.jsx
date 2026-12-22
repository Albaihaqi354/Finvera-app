"use client"
import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle, CheckCircle2, XCircle, Wallet } from 'lucide-react'
import { api } from '@/lib/api/client'
import { useDesktop } from '@/components/desktop/DesktopProvider'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils/cn'

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n, currency = 'IDR') {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n || 0)
}

function statusColor(status) {
  if (status === 'exceeded') return { bar: 'bg-negative', badge: 'text-negative bg-negative/10 border-negative/20' }
  if (status === 'warning')  return { bar: 'bg-accent',   badge: 'text-accent   bg-accent/10   border-accent/20'   }
  return                            { bar: 'bg-positive', badge: 'text-positive bg-positive/10 border-positive/20' }
}

function StatusBadge({ status }) {
  const { badge } = statusColor(status)
  const labels = { ok: 'Aman', warning: 'Mendekati', exceeded: 'Melebihi' }
  const icons  = { ok: CheckCircle2, warning: AlertTriangle, exceeded: XCircle }
  const Icon   = icons[status] || CheckCircle2
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium', badge)}>
      <Icon size={11} /> {labels[status]}
    </span>
  )
}

// ── BudgetModal ───────────────────────────────────────────────────────────────

function BudgetModal({ open, onClose, onSaved, editBudget, categories, year, currency }) {
  const [form, setForm] = useState({ categoryId: '', amount: '', note: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')
  const toast = useToast()

  useEffect(() => {
    if (!open) return
    if (editBudget) {
      setForm({ categoryId: editBudget.category?.id || '', amount: String(editBudget.amount), note: editBudget.note || '' })
    } else {
      setForm({ categoryId: '', amount: '', note: '' })
    }
    setError('')
  }, [open, editBudget])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.categoryId) { setError('Pilih kategori'); return }
    const amount = parseFloat(form.amount)
    if (!amount || amount <= 0) { setError('Nominal budget harus lebih dari 0'); return }
    setSaving(true); setError('')
    try {
      if (editBudget) {
        await api.budgets.update(editBudget.id, { amount, currency, note: form.note.trim() })
        toast.success('Budget diperbarui')
      } else {
        await api.budgets.create({ categoryId: form.categoryId, amount, currency, year, note: form.note.trim() })
        toast.success('Budget ditambahkan')
      }
      onSaved(); onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan')
    } finally { setSaving(false) }
  }

  const expenseCategories = categories.filter(c => c.type === 'expense')

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full max-w-md bg-surface border border-hairline rounded-lg shadow-xl animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline">
          <h2 className="font-display text-xl text-ink">{editBudget ? 'Edit Budget' : 'Set Budget'}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-md text-ink-faint hover:text-ink hover:bg-ink/5 cursor-pointer transition-colors">
            <XCircle size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && <p className="text-sm text-negative bg-negative/10 px-3 py-2 rounded-md">{error}</p>}

          {!editBudget && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-ink-muted">Kategori *</label>
              <select
                className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 cursor-pointer"
                value={form.categoryId} onChange={e => set('categoryId', e.target.value)}
              >
                <option value="">Pilih kategori pengeluaran...</option>
                {expenseCategories.map(c => (
                  <option key={c.id} value={c.id}>{c.icon ? c.icon + ' ' : ''}{c.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-ink-muted">Nominal Budget Tahunan ({year}) *</label>
            <input
              type="number" min="1"
              className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
              placeholder="Contoh: 24000000 (Rp 2 jt/bulan)"
              value={form.amount} onChange={e => set('amount', e.target.value)}
            />
            {form.amount > 0 && (
              <p className="text-xs text-ink-muted">≈ {fmt(parseFloat(form.amount) / 12, currency)}/bulan</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-ink-muted">Catatan</label>
            <input
              className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
              placeholder="Opsional"
              value={form.note} onChange={e => set('note', e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 border border-hairline rounded-lg text-sm font-medium text-ink-muted hover:border-ink/30 cursor-pointer transition-colors">Batal</button>
            <button type="submit" disabled={saving} className="flex-1 h-10 bg-ink text-surface rounded-lg text-sm font-semibold hover:bg-ink/90 cursor-pointer transition-colors disabled:opacity-50">
              {saving ? 'Menyimpan...' : editBudget ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── BudgetRow ─────────────────────────────────────────────────────────────────

function BudgetRow({ item, currency, onEdit, onDelete }) {
  const { bar } = statusColor(item.status)
  const progress = Math.min(item.progress, 100)

  return (
    <div className="border-b border-hairline last:border-0 py-4">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-ink">
              {item.category?.icon ? item.category.icon + ' ' : ''}{item.category?.name}
            </span>
            <StatusBadge status={item.status} />
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            {fmt(item.spentAmount, currency)} dari {fmt(item.budgetAmount, currency)}
            <span className="ml-2 text-ink-faint">· {fmt(item.monthlyBudget, currency)}/bulan</span>
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {item.budgetId && (
            <>
              <button onClick={() => onEdit(item)} className="p-1.5 rounded-md hover:bg-ink/5 text-ink-muted hover:text-ink transition-colors cursor-pointer"><Pencil size={14} /></button>
              <button onClick={() => onDelete(item)} className="p-1.5 rounded-md hover:bg-negative/10 text-ink-muted hover:text-negative transition-colors cursor-pointer"><Trash2 size={14} /></button>
            </>
          )}
          <span className="text-sm font-semibold text-ink-muted tnum w-12 text-right">{item.progress.toFixed(1)}%</span>
        </div>
      </div>
      {/* Progress bar */}
      <div className="h-1.5 bg-hairline rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all', bar)} style={{ width: `${progress}%` }} />
      </div>
      {item.status !== 'ok' && (
        <p className="text-xs mt-1.5">
          {item.status === 'exceeded'
            ? <span className="text-negative">Melebihi budget {fmt(item.spentAmount - item.budgetAmount, currency)}</span>
            : <span className="text-accent">Sisa {fmt(item.remaining, currency)} ({(100 - item.progress).toFixed(1)}%)</span>
          }
        </p>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function BudgetPage() {
  const { currency, categories, isLoaded } = useDesktop()
  const toast = useToast()

  const currentYear = new Date().getFullYear()
  const [year, setYear]           = useState(currentYear)
  const [summary, setSummary]     = useState(null)
  const [loading, setLoading]     = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editBudget, setEditBudget] = useState(null)

  const load = useCallback(async () => {
    if (!isLoaded) return
    setLoading(true)
    try {
      const res = await api.budgets.summary({ year })
      setSummary(res)
      // Check for exceeded budgets and notify
      const exceeded = (res.items || []).filter(i => i.status === 'exceeded')
      if (exceeded.length > 0) {
        toast.warning(`${exceeded.length} kategori melebihi budget tahun ${year}`)
      }
    } catch (err) {
      toast.error(err.message || 'Gagal memuat budget')
    } finally { setLoading(false) }
  }, [isLoaded, year, toast])

  useEffect(() => { load() }, [load])

  const openAdd  = () => { setEditBudget(null); setModalOpen(true) }
  const openEdit = (item) => {
    setEditBudget({ id: item.budgetId, category: item.category, amount: item.budgetAmount, note: '' })
    setModalOpen(true)
  }

  const handleDelete = async (item) => {
    if (!item.budgetId || !window.confirm(`Hapus budget untuk ${item.category?.name}?`)) return
    try {
      await api.budgets.delete(item.budgetId)
      toast.success('Budget dihapus')
      load()
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus')
    }
  }

  const years = [currentYear - 1, currentYear, currentYear + 1]
  const items = summary?.items || []
  const warnings = items.filter(i => i.status === 'warning' || i.status === 'exceeded')

  return (
    <div className="grow space-y-6 font-ibm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink">Budget</h1>
          <p className="text-sm text-ink-muted mt-0.5">Rencana pengeluaran tahunan per kategori</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Year picker */}
          <div className="flex items-center gap-1 bg-ink/5 rounded-lg p-1">
            {years.map(y => (
              <button key={y} onClick={() => setYear(y)} className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer',
                year === y ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              )}>{y}</button>
            ))}
          </div>
          <button onClick={openAdd} className="inline-flex items-center gap-2 h-10 px-4 bg-ink text-surface text-sm font-semibold rounded-lg hover:bg-ink/90 transition-colors cursor-pointer">
            <Plus size={16} /> Set Budget
          </button>
        </div>
      </div>

      {/* Warning banner */}
      {warnings.length > 0 && (
        <div className="flex items-start gap-3 px-4 py-3 bg-accent/10 border border-accent/20 rounded-lg">
          <AlertTriangle size={16} className="text-accent mt-0.5 shrink-0" />
          <p className="text-sm text-ink">
            <span className="font-semibold">{warnings.length} kategori</span> mendekati atau melebihi budget tahun {year}.
          </p>
        </div>
      )}

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-hairline rounded-lg overflow-hidden border border-hairline">
          {[
            { label: 'Total Budget', value: fmt(summary.totalBudget, currency) },
            { label: 'Total Terpakai', value: fmt(summary.totalSpent, currency) },
            { label: 'Sisa', value: fmt(summary.totalRemaining, currency) },
            {
              label: 'Progress',
              value: summary.totalBudget > 0
                ? `${((summary.totalSpent / summary.totalBudget) * 100).toFixed(1)}%`
                : '0%'
            },
          ].map(s => (
            <div key={s.label} className="bg-surface px-4 py-3">
              <p className="text-xs text-ink-faint mb-1">{s.label}</p>
              <p className="font-semibold text-sm text-ink tnum">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Budget list */}
      <div className="bg-surface border border-hairline rounded-lg px-6">
        {loading ? (
          <div className="py-12 text-center text-ink-faint text-sm">Memuat...</div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center text-ink-faint">
            <Wallet size={36} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Belum ada budget untuk tahun {year}</p>
            <p className="text-xs mt-1">Klik &quot;Set Budget&quot; untuk mulai</p>
          </div>
        ) : (
          items.map((item, i) => (
            <BudgetRow
              key={item.category?.id || i} item={item} currency={currency}
              onEdit={openEdit} onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <BudgetModal
        open={modalOpen} onClose={() => setModalOpen(false)}
        onSaved={load} editBudget={editBudget}
        categories={categories} year={year} currency={currency}
      />
    </div>
  )
}
