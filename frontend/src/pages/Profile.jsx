import {
  CakeSlice,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'

const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,20}$/

function Profile() {
  const { user, updateProfile, logout } = useAuth()
  const { showToast } = useStore()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  })
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const initials = (user?.name || 'SC')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setStatusMsg('')
    setErrorMsg('')
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatusMsg('')
    setErrorMsg('')

    const errors = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.'
    } else if (form.name.trim().length > 80) {
      errors.name = 'Name cannot exceed 80 characters.'
    }
    if (!form.phone.trim() || !PHONE_REGEX.test(form.phone.trim())) {
      errors.phone = 'Please enter a valid phone number.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSaving(true)
    const result = await updateProfile({
      name: form.name.trim(),
      phone: form.phone.trim(),
    })
    setSaving(false)

    if (!result.success) {
      setErrorMsg(result.message)
      if (result.fieldErrors) setFieldErrors(result.fieldErrors)
      return
    }

    setForm({
      name: result.user.name,
      phone: result.user.phone,
    })
    setStatusMsg('Profile updated successfully.')
    showToast('Your profile has been updated!')
  }

  const handleLogout = () => {
    logout()
    showToast('You have been logged out.', 'info')
    navigate('/', { replace: true })
  }

  return (
    <div className="bg-cream pb-20">
      <section className="border-b border-linen/70 bg-gradient-to-br from-cream via-cream-soft to-blush/50 py-12 lg:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="font-display flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blush text-2xl font-bold text-rose-dark ring-4 ring-white shadow-sm">
                {initials}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
                  My Account
                </p>
                <h1 className="font-display mt-0.5 text-3xl font-bold text-cocoa">
                  {user?.name}
                </h1>
                <p className="text-sm text-cocoa-muted">{user?.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-cocoa shadow-xs ring-1 ring-linen">
                <ShieldCheck className="h-4 w-4 text-rose" />
                Role: {user?.role}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-linen bg-white px-5 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/60 hover:text-rose-dark"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Account Overview */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-linen bg-white p-7 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Account Details
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                    Full Name
                  </dt>
                  <dd className="font-medium text-cocoa">{user?.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                    Email Address
                  </dt>
                  <dd className="font-medium text-cocoa">{user?.email}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                    Phone Number
                  </dt>
                  <dd className="font-medium text-cocoa">{user?.phone}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                    Account Role
                  </dt>
                  <dd className="mt-0.5 inline-flex rounded-full bg-blush px-3 py-0.5 text-xs font-semibold text-rose-dark">
                    {user?.role}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-blush-strong/70 bg-blush/50 p-6">
            <h3 className="font-display text-lg font-semibold text-cocoa">
              Ready to Celebrate?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-cocoa-muted">
              Explore our freshly baked cakes or revisit your saved favorites anytime.
            </p>
            <Link
              to="/shop"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
            >
              <CakeSlice className="h-3.5 w-3.5" />
              Browse Cakes
            </Link>
          </div>
        </aside>

        {/* Edit Profile Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-linen bg-white p-7 shadow-[var(--shadow-soft)] sm:p-9">
            <h2 className="font-display text-2xl font-semibold text-cocoa">
              Edit Profile
            </h2>
            <p className="mt-1 text-sm text-cocoa-muted">
              Update your full name or phone number below.
            </p>

            {statusMsg && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-2xl border border-blush-strong bg-blush/60 px-4 py-3 text-sm font-medium text-cocoa"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-dark" />
                <span>{statusMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-rose/40 bg-blush/70 px-4 py-3 text-sm font-medium text-rose-dark"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-4 text-sm text-cocoa outline-none transition focus:bg-white ${
                      fieldErrors.name ? 'border-rose' : 'border-linen focus:border-rose'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="profile-phone" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                  <input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-4 text-sm text-cocoa outline-none transition focus:bg-white ${
                      fieldErrors.phone ? 'border-rose' : 'border-linen focus:border-rose'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa-muted">
                    Email Address (Read-only)
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full cursor-not-allowed rounded-2xl border border-linen bg-cream/90 px-4 py-3 text-sm text-cocoa-muted"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa-muted">
                    Account Role (Read-only)
                  </label>
                  <input
                    type="text"
                    value={user?.role || ''}
                    disabled
                    className="w-full cursor-not-allowed rounded-2xl border border-linen bg-cream/90 px-4 py-3 text-sm text-cocoa-muted"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-cocoa px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cocoa-deep disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
