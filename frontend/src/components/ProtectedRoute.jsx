import { Loader2, ShieldAlert } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-linen bg-white px-10 py-8 shadow-[var(--shadow-soft)]">
          <Loader2 className="h-7 w-7 animate-spin text-rose" />
          <p className="text-sm font-medium text-cocoa-muted">Checking your account...</p>
        </div>
      </section>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16">
        <div className="max-w-md rounded-3xl border border-linen bg-white p-8 text-center shadow-[var(--shadow-soft)]">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blush text-rose-dark">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-bold text-cocoa">
            Access Restricted
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-cocoa-muted">
            Your account does not have permission to view this page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/profile"
              className="rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
            >
              My Profile
            </Link>
            <Link
              to="/"
              className="rounded-full border border-linen bg-cream px-6 py-2.5 text-xs font-semibold text-cocoa transition hover:bg-blush/50"
            >
              Back Home
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return children || <Outlet />
}

export default ProtectedRoute
