"use client"
import { useState, useEffect, useCallback } from 'react'
import { Target, Plus, Pencil, Trash2, TrendingUp, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { api } from '@/lib/api/client'
import { useDesktop } from '@/components/desktop/DesktopProvider'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils/cn'

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: 'emergency_fund', label: 'Dana Darurat',       emoji: '🛡️' },
  { key: 'vacation',       label: 'Dana Liburan',       emoji: '✈️' },
  { key: 'wedding',        label: 'Dana Pernikahan',    emoji: '💍' },
  { key: 'vehicle',        label: 'Beli Kendaraan',     emoji: '🚗' },
  { key: 'house',          label: 'Beli Rumah',         emoji: '🏠' },
  { key: 'education',      label: 'Dana Pendidikan',    emoji: '🎓' },
  { key: 'retirement',     label: 'Dana Pensiun',       emoji: '🧓' },
  { key: 'business',       label: 'Modal Usaha',        emoji: '💼' },
  { key: 'other',          label: 'Lainnya',            emoji: '🎯' },
]

const PRIORITIES = [
  { key: 1, label: 'Tinggi',   color: 'text-negative' },
  { key: 2, label: 'Sedang',   color: 'text-accent'   },
  { key: 3, label: 'Rendah',   color: 'text-ink-muted' },
]

const STATUS_FILTERS = ['all', 'active', 'completed', 'cancelled']

function getCategoryLabel(key) {
  return CATEGORIES.find(c => c.key === key) || { label: key, emoji: '🎯' }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n, currency = 'IDR') {
  if (n == null) return '-'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
}

function progressColor(p) {
  if (p >= 100) return 'bg-positive'
  if (p >= 70)  return 'bg-accent'
  return 'bg-ink/20'
}

// ── GoalModal ─────────────────────────────────────────────────────────────────

function GoalModal({ open, onClose, onSaved, editGoal, currency }) {
  const [form, setForm] = useState({
    name: '', description: '', category: 'other',
    targetAmount: '', currentAmount: '0',
    targetDate: '', priority: 2, note: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()

  useEffect(() => {
    if (!open) return
    if (editGoal) {
      setForm({
        name:          editGoal.name || '',
        description:   editGoal.description || '',
        category:      editGoal.category || 'other',
        targetAmount:  String(editGoal.targetAmount || ''),
        currentAmount: String(editGoal.currentAmount || '0'),
        targetDate:    editGoal.targetDate ? editGoal.targetDate.split('T')[0] : '',
        priority:      editGoal.priority || 2,
        note:          editGoal.note || '',
      })
    } else {
      setForm({ name: '', description: '', category: 'other', targetAmount: '', currentAmount: '0', targetDate: '', priority: 2, note: '' })
    }
    setError('')
  }, [open, editGoal])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Nama tujuan wajib diisi'); return }
    const target = parseFloat(form.targetAmount)
    if (!target || target <= 0) { setError('Target dana harus lebih dari 0'); return }
    setSaving(true); setError('')
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        targetAmount: target,
        currentAmount: parseFloat(form.currentAmount) || 0,
        currency,
        targetDate: form.targetDate || null,
        priority: Number(form.priority),
        note: form.note.trim(),
      }
      if (editGoal) {
        await api.goals.update(editGoal.id, { ...payload, status: editGoal.status })
        toast.success('Tujuan berhasil diperbarui')
      } else {
        await api.goals.create(payload)
        toast.success('Tujuan berhasil dibuat')
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-surface border border-hairline rounded-lg shadow-xl animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline sticky top-0 bg-surface z-10">
          <h2 className="font-display text-xl text-ink">{editGoal ? 'Edit Tujuan' : 'Tambah Tujuan Keuangan'}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-md text-ink-faint hover:text-ink hover:bg-ink/5 cursor-pointer transition-colors">
            <XCircle size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && <p className="text-sm text-negative bg-negative/10 px-3 py-2 rounded-md">{error}</p>}

          {/* Nama */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-ink-muted">Nama Tujuan *</label>
            <input
              className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
              placeholder="Contoh: Dana Darurat 6 Bulan"
              value={form.name} onChange={e => set('name', e.target.value)}
            />
          </div>

          {/* Kategori */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-ink-muted">Kategori</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(c => (
                <button
                  key={c.key} type="button"
                  onClick={() => set('category', c.key)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer',
                    form.category === c.key
                      ? 'border-ink bg-ink text-surface'
                      : 'border-hairline text-ink-muted hover:border-ink/30'
                  )}
                >
                  <span>{c.emoji}</span>
                  <span className="truncate text-xs font-medium">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target & Current */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-ink-muted">Target Dana *</label>
              <input
                type="number" min="1"
                className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
                placeholder="30000000"
                value={form.targetAmount} onChange={e => set('targetAmount', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-ink-muted">Dana Terkumpul Saat Ini</label>
              <input
                type="number" min="0"
                className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
                placeholder="0"
                value={form.currentAmount} onChange={e => set('currentAmount', e.target.value)}
              />
            </div>
          </div>

          {/* Target Date & Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-ink-muted">Target Tanggal</label>
              <input
                type="date"
                className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
                value={form.targetDate} onChange={e => set('targetDate', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-ink-muted">Prioritas</label>
              <select
                className="h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors cursor-pointer"
                value={form.priority} onChange={e => set('priority', Number(e.target.value))}
              >
                {PRIORITIES.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
              </select>
            </div>
          </div>

          {/* Catatan */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-ink-muted">Catatan</label>
            <textarea
              rows={2}
              className="bg-background border border-hairline rounded-lg px-3.5 py-3 text-sm text-ink outline-none focus:border-ink/40 transition-colors resize-none"
              placeholder="Rencana / langkah yang akan dilakukan..."
              value={form.note} onChange={e => set('note', e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 border border-hairline rounded-lg text-sm font-medium text-ink-muted hover:border-ink/30 transition-colors cursor-pointer">
              Batal
            </button>
            <button type="submit" disabled={saving} className="flex-1 h-10 bg-ink text-surface rounded-lg text-sm font-semibold hover:bg-ink/90 transition-colors cursor-pointer disabled:opacity-50">
              {saving ? 'Menyimpan...' : editGoal ? 'Simpan Perubahan' : 'Buat Tujuan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── DepositModal ──────────────────────────────────────────────────────────────

function DepositModal({ open, goal, onClose, onSaved }) {
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => { if (open) setAmount('') }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const val = parseFloat(amount)
    if (!val) return
    setSaving(true)
    try {
      await api.goals.deposit(goal.id, { amount: val })
      toast.success('Dana berhasil diperbarui')
      onSaved(); onClose()
    } catch (err) {
      toast.error(err.message || 'Gagal update')
    } finally { setSaving(false) }
  }

  if (!open || !goal) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-surface border border-hairline rounded-lg shadow-xl p-6 animate-scale-in">
        <h3 className="font-semibold text-ink mb-1">Update Dana</h3>
        <p className="text-sm text-ink-muted mb-4">{goal.name}</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-ink-muted mb-1 block">
              Jumlah (positif = tambah, negatif = kurangi)
            </label>
            <input
              type="number" required
              className="w-full h-11 bg-background border border-hairline rounded-lg px-3.5 text-sm text-ink outline-none focus:border-ink/40 transition-colors"
              placeholder="Contoh: 500000 atau -100000"
              value={amount} onChange={e => setAmount(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 h-10 border border-hairline rounded-lg text-sm text-ink-muted hover:border-ink/30 cursor-pointer transition-colors">
              Batal
            </button>
            <button type="submit" disabled={saving} className="flex-1 h-10 bg-ink text-surface rounded-lg text-sm font-semibold hover:bg-ink/90 cursor-pointer transition-colors disabled:opacity-50">
              {saving ? '...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── GoalCard ──────────────────────────────────────────────────────────────────

function GoalCard({ goal, currency, onEdit, onDeposit, onDelete }) {
  const cat = getCategoryLabel(goal.category)
  const prio = PRIORITIES.find(p => p.key === goal.priority)

  return (
    <div className="bg-surface border border-hairline rounded-lg p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl shrink-0">{cat.emoji}</span>
          <div className="min-w-0">
            <p className="font-semibold text-ink truncate">{goal.name}</p>
            <p className="text-xs text-ink-faint">{cat.label}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {goal.status === 'completed' && <CheckCircle2 size={16} className="text-positive" />}
          {goal.status === 'cancelled' && <XCircle size={16} className="text-negative" />}
          <button onClick={() => onDeposit(goal)} className="p-1.5 rounded-md hover:bg-ink/5 text-ink-muted hover:text-ink transition-colors cursor-pointer" title="Update dana">
            <TrendingUp size={15} />
          </button>
          <button onClick={() => onEdit(goal)} className="p-1.5 rounded-md hover:bg-ink/5 text-ink-muted hover:text-ink transition-colors cursor-pointer" title="Edit">
            <Pencil size={15} />
          </button>
          <button onClick={() => onDelete(goal)} className="p-1.5 rounded-md hover:bg-negative/10 text-ink-muted hover:text-negative transition-colors cursor-pointer" title="Hapus">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-ink-muted mb-1.5">
          <span className="font-medium">{fmt(goal.currentAmount, currency)}</span>
          <span>{Math.min(goal.progress, 100).toFixed(1)}%</span>
        </div>
        <div className="h-1.5 bg-hairline rounded-full overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all', progressColor(goal.progress))}
            style={{ width: `${Math.min(goal.progress, 100)}%` }}
          />
        </div>
        <p className="text-xs text-ink-faint mt-1.5">
          Target: <span className="font-medium text-ink">{fmt(goal.targetAmount, currency)}</span>
          {goal.remaining > 0 && <span className="ml-1">· Kurang {fmt(goal.remaining, currency)}</span>}
        </p>
      </div>

      {/* Footer info */}
      <div className="flex items-center justify-between text-xs text-ink-faint pt-1 border-t border-hairline">
        <div className="flex items-center gap-1">
          <span className={cn('font-semibold', prio?.color)}>{prio?.label}</span>
        </div>
        <div className="flex items-center gap-3">
          {goal.targetDate && (
            <div className="flex items-center gap-1">
              <Clock size={12} />
              <span>{new Date(goal.targetDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            </div>
          )}
          {goal.monthlyNeeded > 0 && (
            <span className="text-accent font-medium">{fmt(goal.monthlyNeeded, currency)}/bln</span>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function GoalsPage() {
  const { currency, isLoaded } = useDesktop()
  const toast = useToast()

  const [goals, setGoals]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [statusFilter, setStatus]   = useState('active')
  const [modalOpen, setModalOpen]   = useState(false)
  const [editGoal, setEditGoal]     = useState(null)
  const [depositGoal, setDeposit]   = useState(null)

  const load = useCallback(async () => {
    if (!isLoaded) return
    setLoading(true)
    try {
      const params = statusFilter === 'all' ? { limit: 100 } : { status: statusFilter, limit: 100 }
      const res = await api.goals.getAll(params)
      const list = Array.isArray(res) ? res : (res.data || [])
      setGoals(list)
    } catch (err) {
      toast.error(err.message || 'Gagal memuat goals')
    } finally {
      setLoading(false)
    }
  }, [isLoaded, statusFilter, toast])

  useEffect(() => { load() }, [load])

  const openAdd  = () => { setEditGoal(null); setModalOpen(true) }
  const openEdit = (g) => { setEditGoal(g); setModalOpen(true) }

  const handleDelete = async (g) => {
    if (!window.confirm(`Hapus tujuan "${g.name}"?`)) return
    try {
      await api.goals.delete(g.id)
      toast.success('Tujuan dihapus')
      load()
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus')
    }
  }

  // Summary stats
  const totalTarget  = goals.reduce((s, g) => s + g.targetAmount,  0)
  const totalCurrent = goals.reduce((s, g) => s + g.currentAmount, 0)
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0

  return (
    <div className="grow space-y-6 font-ibm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink">Financial Goals</h1>
          <p className="text-sm text-ink-muted mt-0.5">Tujuan keuangan dan progress dana terkumpul</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 h-10 px-4 bg-ink text-surface text-sm font-semibold rounded-lg hover:bg-ink/90 transition-colors cursor-pointer"
        >
          <Plus size={16} /> Tambah Tujuan
        </button>
      </div>

      {/* Summary strip */}
      {goals.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-hairline rounded-lg overflow-hidden border border-hairline">
          {[
            { label: 'Total Goals',      value: goals.length, isCurrency: false },
            { label: 'Total Target',     value: fmt(totalTarget, currency),   isCurrency: true },
            { label: 'Terkumpul',        value: fmt(totalCurrent, currency),  isCurrency: true },
            { label: 'Progress',         value: `${overallProgress.toFixed(1)}%`, isCurrency: false },
          ].map(s => (
            <div key={s.label} className="bg-surface px-4 py-3">
              <p className="text-xs text-ink-faint mb-1">{s.label}</p>
              <p className="font-semibold text-ink text-sm tnum">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 bg-ink/5 rounded-lg p-1 w-fit">
        {STATUS_FILTERS.map(s => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={cn(
              'px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer capitalize',
              statusFilter === s ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            )}
          >{s === 'all' ? 'Semua' : s}</button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-surface border border-hairline rounded-lg p-5 h-48 animate-shimmer"
              style={{ background: 'linear-gradient(90deg,var(--hairline) 25%,var(--hairline-strong) 37%,var(--hairline) 63%)', backgroundSize: '400% 100%' }}
            />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="text-center py-24 text-ink-faint">
          <Target size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">Belum ada tujuan keuangan</p>
          <p className="text-xs mt-1">Tambahkan tujuan pertama untuk mulai tracking</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map(g => (
            <GoalCard
              key={g.id} goal={g} currency={currency}
              onEdit={openEdit} onDeposit={setDeposit} onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <GoalModal
        open={modalOpen} onClose={() => setModalOpen(false)}
        onSaved={load} editGoal={editGoal} currency={currency}
      />
      <DepositModal
        open={!!depositGoal} goal={depositGoal}
        onClose={() => setDeposit(null)} onSaved={load}
      />
    </div>
  )
}
