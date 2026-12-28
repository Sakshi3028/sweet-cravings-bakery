import {
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  Mail,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AboutSection from '../components/AboutSection'
import CategorySection from '../components/CategorySection'
import FeaturedProducts from '../components/FeaturedProducts'
import HeroSection from '../components/HeroSection'
import ProductCard from '../components/ProductCard'
import Testimonials from '../components/Testimonials'
import { useStore } from '../context/StoreContext'
import { fetchProducts } from '../services/productService'

const PROMISES = [
  {
    icon: Sparkles,
    title: 'Baked Fresh Daily',
    description: 'Small-batch sponges whisked every morning with pasture-raised butter.',
  },
  {
    icon: Award,
    title: 'Finest Ingredients',
    description: 'Belgian couverture chocolate, Madagascar vanilla, and seasonal orchard fruit.',
  },
  {
    icon: Truck,
    title: 'Chilled Delivery',
    description: 'Temperature-controlled vans ensure every floral swirl arrives immaculate.',
  },
  {
    icon: HeartHandshake,
    title: 'Custom Celebrations',
    description: 'Hand-piped messages and bespoke flavors crafted for life’s milestones.',
  },
]

function Home() {
  const { showToast } = useStore()
  const [bestSellers, setBestSellers] = useState([])
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [emailError, setEmailError] = useState('')

  useEffect(() => {
    let active = true
    fetchProducts({ sort: 'rating', limit: 3, available: 'true' })
      .then((data) => {
        if (active) setBestSellers(data.products || [])
      })
      .catch(() => {
        if (active) setBestSellers([])
      })
    return () => {
      active = false
    }
  }, [])

  const handleSubscribe = (e) => {
    e.preventDefault()
    const cleaned = email.trim()
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setEmailError('')
    setSubscribed(true)
    setEmail('')
    showToast('Welcome to the Sweet Cravings newsletter!')
  }

  return (
    <div>
      <HeroSection />

      {/* Promise Strip */}
      <section className="border-y border-linen/70 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {PROMISES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold text-cocoa">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-cocoa-muted">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CategorySection />

      <FeaturedProducts />

      {/* Best Sellers (top rated from MongoDB) */}
      {bestSellers.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[2rem] border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:p-12">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-dark">
                    <Star className="h-3.5 w-3.5 fill-honey text-honey" />
                    Customer Favorites
                  </span>
                  <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-cocoa sm:text-4xl">
                    Our Best Sellers
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-cocoa-muted">
                    The highest-rated cakes ordered week after week for birthdays, anniversaries, and cozy Sunday gatherings.
                  </p>
                </div>
                <Link
                  to="/shop?sort=rating"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blush px-5 py-2.5 text-xs font-semibold text-cocoa transition hover:bg-blush-strong/80"
                >
                  <span>Shop Top Rated</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {bestSellers.map((cake, index) => (
                  <div key={cake.id} className="relative">
                    <span className="absolute -left-2 -top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-cocoa text-xs font-bold text-white shadow-md">
                      #{index + 1}
                    </span>
                    <ProductCard product={cake} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <AboutSection />

      <Testimonials />

      {/* Newsletter Subscription */}
      <section id="newsletter" className="px-4 pb-20 pt-4 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blush via-[#FBE0E6] to-[#F6D3DC] px-6 py-14 text-center shadow-[var(--shadow-soft)] sm:px-12 lg:py-16">
          <div className="pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full bg-white/45 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-rose/15 blur-2xl" />

          <div className="relative mx-auto max-w-xl">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-rose-dark shadow-sm">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-cocoa sm:text-4xl">
              Join Our Sweet List
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa-muted sm:text-base">
              Be the first to taste seasonal menus, holiday cake drops, and enjoy 10% off your first celebration order.
            </p>

            {subscribed ? (
              <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-cocoa shadow-sm">
                <CheckCircle2 className="h-5 w-5 text-rose" />
                <span>You&rsquo;re subscribed! Watch your inbox for something sweet.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (emailError) setEmailError('')
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  className="flex-1 rounded-full border border-white/80 bg-white px-5 py-3.5 text-sm text-cocoa shadow-xs outline-none transition placeholder:text-cocoa-muted/70 focus:border-rose"
                />
                <button
                  type="submit"
                  className="rounded-full bg-cocoa px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cocoa-deep"
                >
                  Subscribe
                </button>
              </form>
            )}

            {emailError && (
              <p className="mt-2.5 text-xs font-medium text-rose-dark">{emailError}</p>
            )}

            <p className="mt-4 text-[11px] text-cocoa-muted/85">
              Zero spam—only freshly baked announcements. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
