import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import CartDrawer from '../components/CartDrawer'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import SearchModal from '../components/SearchModal'
import Toast from '../components/Toast'
import UserModal from '../components/UserModal'
import WishlistDrawer from '../components/WishlistDrawer'

function MainLayout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 80)
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col bg-cream text-cocoa">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <UserModal />
      <Toast />
    </div>
  )
}

export default MainLayout
