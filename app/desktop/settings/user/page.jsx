"use client"
import { useEffect, useState } from 'react'
import { Save, User, Mail, Lock, Shield, Eye, EyeOff, X } from 'lucide-react'
import { api, removeToken } from '@/lib/api/client'
import { useToast } from '@/components/ui/Toast'
import { useRouter } from 'next/navigation'

// ── Change Password Modal ─────────────────────────────────────────────────────

function ChangePasswordModal({ open, onClose }) {
  const toast   = useToast()
  const router  = useRouter()
  const [form, setForm]     = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [show, setShow]     = useState({ current: false, new: false, confirm: false })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => {
    if (open) { setForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); setError('') }
  }, [open])

  const set    = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggle = (k)    => setShow(s => ({ ...s, [k]: !s[k] }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match')
      return
    }
    if (form.newPassword.length < 8) {
      setError('New password must be at least 8 characters')
      return
    }
    setSaving(true); setError('')
    try {
      await api.users.changePassword({
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
      })
      toast.success('Password changed. Please log in again.')
      onClose()
      setTimeout(() => {
        removeToken()
        router.push('/auth/signin')
      }, 1500)
    } catch (err) {
      setError(err.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-surface border border-brand-black/10 rounded-2xl shadow-2xl p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-brand-black">Change Password</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-black/5 text-brand-black/40 cursor-pointer transition-colors">
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2.5 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-xl text-xs font-semibold text-red-600 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'currentPassword', label: 'Current Password',     showKey: 'current' },
            { key: 'newPassword',     label: 'New Password',          showKey: 'new'     },
            { key: 'confirmPassword', label: 'Confirm New Password',  showKey: 'confirm' },
          ].map(({ key, label, showKey }) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs font-bold text-brand-black/60">{label}</label>
              <div className="relative">
                <input
                  type={show[showKey] ? 'text' : 'password'}
                  value={form[key]}
                  onChange={e => set(key, e.target.value)}
                  required
                  className="w-full bg-base-light border border-transparent focus:bg-surface focus:border-brand-black/20 rounded-xl px-4 py-2.5 text-sm font-medium text-brand-black/80 outline-none transition-all pr-11"
                  placeholder="••••••••"
                  disabled={saving}
                />
                <button
                  type="button"
                  onClick={() => toggle(showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-black/40 hover:text-brand-black/70 cursor-pointer"
                >
                  {show[showKey] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            <button
              type="button" onClick={onClose}
              className="flex-1 py-2.5 bg-brand-black/5 hover:bg-brand-black/10 text-brand-black rounded-xl text-sm font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit" disabled={saving}
              className="flex-1 py-2.5 bg-brand-black text-brand-primary rounded-xl text-sm font-semibold hover:bg-brand-black/80 cursor-pointer transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function UserSettingsPage() {
  const [profile, setProfile]     = useState({ username: '', email: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [pwModalOpen, setPwModal] = useState(false)
  const toast = useToast()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.users.getProfile()
        setProfile({ username: res.username || '', email: res.email || '' })
      } catch (err) {
        console.error('Failed to load profile:', err)
        try {
          const raw = localStorage.getItem('finvera_user')
          if (raw) {
            const u = JSON.parse(raw)
            setProfile({ username: u.username || '', email: u.email || '' })
          }
        } catch {
          // localStorage corrupt — ignore
        }
      }
    }
    fetchProfile()
  }, [])

  const saveProfile = async () => {
    if (!profile.username.trim()) {
      toast.error('Username cannot be empty.')
      return
    }
    try {
      setIsLoading(true)
      await api.users.updateProfile(profile)
      try {
        const raw = localStorage.getItem('finvera_user')
        const prev = raw ? JSON.parse(raw) : {}
        localStorage.setItem('finvera_user', JSON.stringify({ ...prev, ...profile }))
      } catch {
        // localStorage update failed — non-critical
      }
      toast.success('Profile saved successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to save profile')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-brand-black">User Settings</h2>
        <button
          type="button"
          onClick={saveProfile}
          disabled={isLoading}
          className="flex items-center gap-1.5 bg-brand-black hover:bg-brand-black/80 text-brand-primary px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          {isLoading ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="bg-surface rounded-3xl shadow-sm border border-brand-black/5 flex-1 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-2xl space-y-8">

          {/* Profile Picture */}
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-brand-black/5 border-4 border-white shadow-md flex items-center justify-center overflow-hidden relative group">
              <User className="w-10 h-10 text-brand-black/40" />
              <div className="absolute inset-0 bg-brand-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                <span className="text-xs font-bold text-white">Upload</span>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-brand-black">Profile Picture</h3>
              <p className="text-xs font-medium text-brand-black/40 mt-1">Recommended size: 256x256px. Formats: JPG, PNG.</p>
              <button type="button" className="mt-3 text-xs font-bold text-[#E6923F] hover:text-[#d08235] transition-colors">
                Remove Picture
              </button>
            </div>
          </div>

          {/* Profile Info */}
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-brand-black border-b border-brand-black/5 pb-2">Profile Information</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="profile-username" className="text-xs font-bold text-brand-black/60 flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-black/40" />
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  value={profile.username}
                  onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
                  className="w-full bg-base-light border border-transparent focus:bg-surface focus:border-brand-black/20 rounded-xl px-4 py-2.5 text-sm font-bold text-brand-black/80 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="profile-email" className="text-xs font-bold text-brand-black/60 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-black/40" />
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                  className="w-full bg-base-light border border-transparent focus:bg-surface focus:border-brand-black/20 rounded-xl px-4 py-2.5 text-sm font-bold text-brand-black/80 outline-none transition-all"
                />
              </div>
            </div>
          </section>

          {/* Security */}
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-brand-black border-b border-brand-black/5 pb-2">Security</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-base-light border border-brand-black/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-surface shadow-sm flex items-center justify-center text-brand-black/60">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-brand-black">Password</h4>
                    <p className="text-xs font-medium text-brand-black/50">Change your account password</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPwModal(true)}
                  className="text-xs font-bold bg-surface border border-brand-black/10 px-4 py-2 rounded-lg hover:bg-brand-black/5 transition-colors shadow-sm cursor-pointer"
                >
                  Change
                </button>
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl bg-base-light border border-brand-black/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-surface shadow-sm flex items-center justify-center text-brand-black/60">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-brand-black">Two-Factor Authentication</h4>
                    <p className="text-xs font-medium text-brand-black/50">Not configured</p>
                  </div>
                </div>
                <button type="button" className="text-xs font-bold bg-brand-black text-brand-primary px-4 py-2 rounded-lg hover:bg-brand-black/80 transition-colors shadow-sm cursor-pointer">
                  Enable
                </button>
              </div>
            </div>
          </section>

        </div>
      </div>

      <ChangePasswordModal open={pwModalOpen} onClose={() => setPwModal(false)} />
    </div>
  )
}
