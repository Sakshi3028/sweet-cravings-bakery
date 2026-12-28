import { LogOut, User, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'

function UserModal() {
  const { isUserOpen, setIsUserOpen, showToast } = useStore()
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  if (!isUserOpen) return null

  const handleLogout = () => {
    logout()
    setIsUserOpen(false)
    showToast('You have been logged out.', 'info')
    navigate('/', { replace: true })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Account">
      <div
        className="absolute inset-0 bg-cocoa-deep/40 backdrop-blur-[2px]"
        onClick={() => setIsUserOpen(false)}
      />

      <div className="animate-fade-up relative z-10 w-full max-w-sm rounded-3xl border border-linen bg-cream p-7 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => setIsUserOpen(false)}
          aria-label="Close account modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-cocoa-muted transition hover:bg-blush hover:text-cocoa"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blush text-rose-dark">
          <User className="h-6 w-6" />
        </div>

        {isAuthenticated ? (
          <>
            <h2 className="font-display text-2xl font-semibold text-cocoa">
              {user?.name}
            </h2>
            <p className="mt-1 text-xs text-cocoa-muted">{user?.email}</p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/profile"
                onClick={() => setIsUserOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
              >
                <User className="h-4 w-4" />
                View My Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-linen bg-white px-5 py-2.5 text-sm font-medium text-cocoa transition hover:bg-blush/50 hover:text-rose-dark"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="font-display text-2xl font-semibold text-cocoa">
              Welcome to Sweet Cravings
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-cocoa-muted">
              Sign in or create an account to manage your profile and celebration preferences.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/login"
                onClick={() => setIsUserOpen(false)}
                className="rounded-full bg-cocoa px-5 py-3 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setIsUserOpen(false)}
                className="rounded-full border border-linen bg-white px-5 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-blush/50"
              >
                Create Account
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default UserModal
