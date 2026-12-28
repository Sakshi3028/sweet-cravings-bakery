import {
  CakeSlice,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { heroImage } from '../data/bakeryData'

const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,20}$/

function Register() {
  const { register, isAuthenticated, loading: authLoading } = useAuth()
  const { showToast } = useStore()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [successMsg, setSuccessMsg] = useState('')

  if (!authLoading && isAuthenticated && !successMsg) {
    return <Navigate to="/" replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFormError('')
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const validate = () => {
    const errors = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.'
    } else if (form.name.trim().length > 80) {
      errors.name = 'Full name cannot exceed 80 characters.'
    }

    if (!form.email.trim()) {
      errors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }

    if (!form.phone.trim()) {
      errors.phone = 'Phone number is required.'
    } else if (!PHONE_REGEX.test(form.phone.trim())) {
      errors.phone = 'Please enter a valid phone number.'
    }

    if (!form.password) {
      errors.password = 'Password is required.'
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.'
    } else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      errors.password = 'Password must include at least one letter and one number.'
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSuccessMsg('')

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    const result = await register({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      confirmPassword: form.confirmPassword,
    })
    setSubmitting(false)

    if (!result.success) {
      setFormError(result.message)
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors)
      }
      return
    }

    setSuccessMsg('Welcome to Sweet Cravings! Redirecting you home...')
    showToast(`Welcome, ${result.user.name.split(' ')[0]}! Account created.`)
    window.setTimeout(() => {
      navigate('/', { replace: true })
    }, 350)
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-cream via-cream-soft to-blush/50 py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2.25rem] border border-linen bg-white shadow-[var(--shadow-float)] mx-4 sm:mx-6 lg:mx-auto lg:grid-cols-12">
        {/* Visual Side Panel */}
        <div className="relative hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <img
            src={heroImage}
            alt="Pastel pink floral celebration cake"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-deep/90 via-cocoa-deep/45 to-cocoa-deep/20" />

          <div className="relative z-10 p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-xs font-semibold text-cocoa shadow-sm">
              <CakeSlice className="h-4 w-4 text-rose" />
              Sweet Cravings
            </span>
          </div>

          <div className="relative z-10 p-10 text-white">
            <h2 className="font-display text-3xl font-bold leading-tight">
              Join Our Sweet Community
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/85">
              Create your customer account to manage your profile, save favorite celebration cakes, and enjoy faster future checkouts.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
              Create Account
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-bold text-cocoa sm:text-4xl">
              Register with Sweet Cravings
            </h1>
            <p className="mt-2 text-sm text-cocoa-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-rose-dark underline-offset-4 hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {successMsg && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2.5 rounded-2xl border border-blush-strong bg-blush/60 px-4 py-3 text-sm font-medium text-cocoa"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-dark" />
              <span>{successMsg}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-5 rounded-2xl border border-rose/40 bg-blush/70 px-4 py-3 text-sm font-medium text-rose-dark"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="register-name" className="mb-1.5 block text-xs font-semibold text-cocoa">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Clara Bennett"
                  className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-4 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
                    fieldErrors.name ? 'border-rose' : 'border-linen focus:border-rose'
                  }`}
                />
              </div>
              {fieldErrors.name && (
                <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.name}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Email */}
              <div>
                <label htmlFor="register-email" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="clara@example.com"
                    className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-4 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
                      fieldErrors.email ? 'border-rose' : 'border-linen focus:border-rose'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="register-phone" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                  <input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555-234-5678"
                    className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-4 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
                      fieldErrors.phone ? 'border-rose' : 'border-linen focus:border-rose'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Password */}
              <div>
                <label htmlFor="register-password" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 8 chars"
                    className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-11 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
                      fieldErrors.password ? 'border-rose' : 'border-linen focus:border-rose'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa-muted transition hover:text-cocoa"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.password}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-cocoa-muted">
                    At least 8 characters with a letter and a number.
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="register-confirm-password" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className={`w-full rounded-2xl border bg-cream/60 py-3 pl-11 pr-11 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
                      fieldErrors.confirmPassword ? 'border-rose' : 'border-linen focus:border-rose'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa-muted transition hover:text-cocoa"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-cocoa-deep disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Register
