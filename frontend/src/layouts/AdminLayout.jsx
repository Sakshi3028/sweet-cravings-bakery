import {
  CakeSlice,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Toast from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package, end: true },
  { label: 'Add Product', to: '/admin/products/new', icon: PlusCircle, end: true },
]

function AdminLayout() {
  const { user, logout } = useAuth()
  const { showToast } = useStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    showToast('You have been logged out.', 'info')
    navigate('/', { replace: true })
  }

  const initials = (user?.name || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

  return (
    <div className="flex min-h-screen bg-cream text-cocoa">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-cocoa-deep/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-cocoa-deep text-cream shadow-xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
          <Link to="/admin" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush/15 text-blush-strong ring-1 ring-blush-strong/30">
              <CakeSlice className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="font-display block text-lg font-bold text-white">
                Sweet Cravings
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-blush-strong">
                Admin Studio
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-full text-cream/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6" aria-label="Admin navigation">
          {ADMIN_NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blush/18 text-white shadow-xs ring-1 ring-blush-strong/30'
                    : 'text-cream/75 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0 text-blush-strong" />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="my-5 border-t border-white/10" />

          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-cream/75 transition hover:bg-white/8 hover:text-white"
          >
            <ExternalLink className="h-[18px] w-[18px] shrink-0 text-blush-strong" />
            <span>View Storefront</span>
          </Link>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/8 p-3">
            <span className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-bold text-rose-dark">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[10px] text-blush-strong">{user?.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white/12 py-2.5 text-xs font-semibold text-white transition hover:bg-rose"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-linen/80 bg-cream/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-linen bg-white text-cocoa transition hover:bg-blush lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-rose">
                Bakery Management
              </p>
              <p className="font-display text-lg font-semibold leading-tight text-cocoa">
                Sweet Cravings Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-blush-strong/70 bg-blush/60 px-3.5 py-1.5 text-[11px] font-semibold text-rose-dark sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN
            </span>
            <Link
              to="/shop"
              className="rounded-full border border-linen bg-white px-4 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50"
            >
              Open Shop
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <Toast />
    </div>
  )
}

export default AdminLayout
