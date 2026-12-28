import { ArrowRight, Loader2, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { fetchProducts } from '../services/productService'
import { formatPrice, getEffectivePrice, getProductImage } from '../utils/formatPrice'

function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, addToCart } = useStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isSearchOpen) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60)
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsSearchOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isSearchOpen, setIsSearchOpen])

  useEffect(() => {
    if (!isSearchOpen) return
    let active = true
    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const term = query.trim()
        const data = await fetchProducts(
          term ? { search: term, limit: 6 } : { featured: 'true', limit: 4 },
        )
        if (active) setResults(data.products || [])
      } catch {
        if (active) setError('Could not reach the bakery menu right now.')
      } finally {
        if (active) setLoading(false)
      }
    }, 220)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [isSearchOpen, query])

  if (!isSearchOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const term = query.trim()
    setIsSearchOpen(false)
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24" role="dialog" aria-modal="true" aria-label="Search cakes">
      <div
        className="absolute inset-0 bg-cocoa-deep/45 backdrop-blur-[2px]"
        onClick={() => setIsSearchOpen(false)}
      />

      <div className="animate-fade-up relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-linen bg-cream shadow-2xl">
        <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-linen bg-white px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-rose" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chocolate truffle, red velvet, wedding, fondant..."
            className="w-full bg-transparent text-sm text-cocoa outline-none placeholder:text-cocoa-muted/70 sm:text-base"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-cocoa-muted transition hover:bg-blush hover:text-cocoa"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa-muted">
            {query.trim() ? `Matches (${results.length})` : 'Popular Creations'}
          </p>

          {loading ? (
            <div className="flex items-center justify-center py-8 text-sm text-cocoa-muted">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-rose" />
              Searching cakes...
            </div>
          ) : error ? (
            <p className="rounded-2xl bg-white px-4 py-6 text-center text-sm text-rose-dark">
              {error}
            </p>
          ) : results.length === 0 ? (
            <p className="rounded-2xl bg-white px-4 py-8 text-center text-sm text-cocoa-muted">
              No cakes matched &ldquo;{query}&rdquo;. Try searching for chocolate, vanilla, or anniversary.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {results.map((cake) => (
                <li
                  key={cake.id}
                  className="flex items-center gap-4 rounded-2xl border border-linen/70 bg-white p-3 transition hover:border-blush-strong hover:shadow-xs"
                >
                  <Link
                    to={`/product/${cake.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="shrink-0"
                  >
                    <img
                      src={getProductImage(cake)}
                      alt={cake.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                  </Link>
                  <Link
                    to={`/product/${cake.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="min-w-0 flex-1"
                  >
                    <h4 className="font-display truncate text-sm font-semibold text-cocoa hover:text-rose-dark">
                      {cake.name}
                    </h4>
                    <p className="text-xs text-cocoa-muted">
                      {cake.category} &middot; {formatPrice(getEffectivePrice(cake))}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(cake)}
                    className="shrink-0 rounded-full bg-cocoa px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-dark"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false)
              navigate(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : '/shop')
            }}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-blush/80 py-2.5 text-xs font-semibold text-cocoa transition hover:bg-blush-strong/70"
          >
            <span>View all cakes in Shop</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default SearchModal
