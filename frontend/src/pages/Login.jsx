import { CakeSlice, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { storyImage } from '../data/bakeryData'

function Login() {
  const {
    login,
    isAuthenticated,
    loading: authLoading,
    error: authError,
    clearError,
  } = useAuth()
  const { showToast } = useStore()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  if (!authLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFormError('')
    clearError()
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
    if (!form.email.trim()) {
      errors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (!form.password) {
      errors.password = 'Password is required.'
    }
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    const result = await login({
      email: form.email.trim(),
      password: form.password,
    })
    setSubmitting(false)

    if (!result.success) {
      setFormError(result.message)
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors)
      }
      return
    }

    showToast(`Welcome back, ${result.user.name.split(' ')[0]}!`)
    navigate(redirectTo, { replace: true })
  }

  const displayedError = formError || authError

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-cream via-cream-soft to-blush/50 py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2.25rem] border border-linen bg-white shadow-[var(--shadow-float)] mx-4 sm:mx-6 lg:mx-auto lg:grid-cols-12">
        {/* Visual Side Panel */}
        <div className="relative hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <img
            src={storyImage}
            alt="Pastry chef smoothing pastel pink buttercream frosting"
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
              Welcome Back, Sweet Lover
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/85">
              Sign in to access your customer profile, manage your contact details, and revisit your celebration picks.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
              Customer Sign In
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-bold text-cocoa sm:text-4xl">
              Login to Your Account
            </h1>
            <p className="mt-2 text-sm text-cocoa-muted">
              New to Sweet Cravings?{' '}
              <Link to="/register" className="font-semibold text-rose-dark underline-offset-4 hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          {displayedError && (
            <div
              role="alert"
              className="mb-5 rounded-2xl border border-rose/40 bg-blush/70 px-4 py-3 text-sm font-medium text-rose-dark"
            >
              {displayedError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-cocoa">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                <input
                  id="login-email"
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

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-cocoa">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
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
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-cocoa-deep disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Login
