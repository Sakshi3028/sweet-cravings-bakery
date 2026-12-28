import { AlertCircle, ArrowRight, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchFeaturedProducts } from '../services/productService'
import ProductCard from './ProductCard'

function FeaturedProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true
    fetchFeaturedProducts(8)
      .then((data) => {
        if (!active) return
        setProducts(data.products || [])
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err?.response?.data?.message || 'Unable to load featured cakes right now.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [retryKey])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setRetryKey((prev) => prev + 1)
  }

  return (
    <section id="featured" className="scroll-mt-24 bg-blush/30 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            From Our Kitchen
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-cocoa sm:text-4xl">
            Featured Cakes
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cocoa-muted sm:text-base">
            Signature creations lovingly piped and decorated to order. Save your favorites or explore full details before adding to your box.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-3xl border border-linen bg-white shadow-[var(--shadow-soft)]"
              >
                <div className="aspect-square animate-pulse bg-blush/50" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-20 animate-pulse rounded-full bg-blush/60" />
                  <div className="h-5 w-3/4 animate-pulse rounded-full bg-linen/80" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-linen/60" />
                  <div className="flex items-center justify-between pt-3">
                    <div className="h-6 w-16 animate-pulse rounded-full bg-linen/80" />
                    <div className="h-9 w-28 animate-pulse rounded-full bg-blush/70" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-rose/30 bg-white p-8 text-center shadow-[var(--shadow-soft)]">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-dark" />
            <p className="mt-3 text-sm font-medium text-cocoa">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-linen bg-white p-10 text-center shadow-[var(--shadow-soft)]">
            <p className="font-display text-xl font-semibold text-cocoa">
              No featured cakes yet
            </p>
            <p className="mt-2 text-sm text-cocoa-muted">
              Check back soon or browse our full menu.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((cake) => (
              <ProductCard key={cake.id} product={cake} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-cocoa bg-transparent px-8 py-3.5 text-sm font-semibold text-cocoa transition-all duration-200 hover:bg-cocoa hover:text-white"
          >
            <span>Browse Full Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
