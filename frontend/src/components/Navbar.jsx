import {
  ArrowRight,
  CakeSlice,
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'

const NAV_LINKS = [
  { label: 'Home', to: '/', type: 'route' },
  { label: 'Shop', to: '/shop', type: 'route' },
  { label: 'Categories', to: '/#categories', type: 'hash' },
  { label: 'About', to: '/about', type: 'route' },
  { label: 'Contact', to: '/contact', type: 'route' },
]

function Navbar() {
  const {
    cartCount,
    wishlistCount,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
    showToast,
  } = useStore()
  const { user, isAuthenticated, isAdmin, logout } = useAuth()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleCategoriesClick = (e) => {
    e.preventDefault()
    setMobileOpen(false)
    if (location.pathname === '/') {
      const target = document.getElementById('categories')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    } else {
      navigate('/')
      window.setTimeout(() => {
        const target = document.getElementById('categories')
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 120)
    }
  }

  const handleLogout = () => {
    setMobileOpen(false)
    logout()
    showToast('You have been logged out.', 'info')
    navigate('/', { replace: true })
  }

  const firstName = user?.name?.split(' ')[0] || 'Account'

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-linen/90 bg-cream/95 shadow-[0_6px_24px_-16px_rgba(59,35,29,0.22)] backdrop-blur-md'
          : 'border-b border-linen/60 bg-cream/90 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-rose-dark ring-1 ring-blush-strong/70 transition-transform duration-300 group-hover:scale-105">
            <CakeSlice className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-xl font-bold tracking-tight text-cocoa sm:text-[22px]">
              Sweet Cravings
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-rose sm:block">
              Artisan Bakery
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) =>
            item.type === 'hash' ? (
              <a
                key={item.label}
                href={item.to}
                onClick={handleCategoriesClick}
                className={`relative text-sm font-medium transition-colors ${
                  location.pathname === '/' && location.hash === '#categories'
                    ? 'text-rose-dark'
                    : 'text-cocoa hover:text-rose-dark'
                }`}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-rose after:transition-transform after:duration-200 ${
                    isActive
                      ? 'text-rose-dark after:scale-x-100'
                      : 'text-cocoa after:scale-x-0 hover:text-rose-dark hover:after:scale-x-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        {/* Action Icons & Auth Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search cakes"
            className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush hover:text-rose-dark"
          >
            <Search className="h-[19px] w-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => setIsWishlistOpen(true)}
            aria-label="Open wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush hover:text-rose-dark"
          >
            <Heart className="h-[19px] w-[19px]" />
            {wishlistCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush hover:text-rose-dark"
          >
            <ShoppingBag className="h-[19px] w-[19px]" />
            {cartCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cocoa px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>

          {/* Desktop Auth Controls */}
          <div className="ml-1 hidden items-center gap-2 border-l border-linen pl-3 lg:flex">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-2 text-xs font-semibold text-rose-dark transition hover:bg-blush-strong/80"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-linen bg-white px-3.5 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50 hover:text-rose-dark"
                >
                  <User className="h-3.5 w-3.5 text-rose" />
                  <span>{firstName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="inline-flex items-center gap-1.5 rounded-full bg-cocoa px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3.5 py-2 text-xs font-semibold text-cocoa transition hover:bg-blush hover:text-rose-dark"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-cocoa px-4 py-2 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="ml-1 flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-linen bg-cream-soft px-4 pb-6 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) =>
              item.type === 'hash' ? (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={handleCategoriesClick}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-cocoa transition hover:bg-blush/60 hover:text-rose-dark"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-rose" />
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blush text-rose-dark'
                        : 'text-cocoa hover:bg-blush/60 hover:text-rose-dark'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-rose" />
                </NavLink>
              ),
            )}
          </nav>

          <div className="mt-4 flex items-center gap-2 border-t border-linen pt-4">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-blush py-2.5 text-sm font-semibold text-rose-dark transition hover:bg-blush-strong/80"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-linen bg-white py-2.5 text-sm font-semibold text-cocoa transition hover:bg-blush/50"
                >
                  <User className="h-4 w-4 text-rose" />
                  {firstName}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cocoa py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center rounded-full border border-linen bg-white py-2.5 text-sm font-semibold text-cocoa transition hover:bg-blush/50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center rounded-full bg-cocoa py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
