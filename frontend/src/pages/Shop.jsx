import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { PRODUCT_CATEGORIES } from '../data/bakeryData'
import { fetchProducts } from '../services/productService'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
]

function normalizeCategoryParam(raw) {
  if (!raw || raw.toLowerCase() === 'all') return 'all'
  const lower = raw.toLowerCase()
  if (lower === 'designer' || lower === 'designer-cakes' || lower === 'designer cakes') {
    return 'Designer Cakes'
  }
  const match = PRODUCT_CATEGORIES.find((c) => c.name.toLowerCase() === lower)
  return match ? match.name : raw
}

function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeCategory = normalizeCategoryParam(searchParams.get('category'))
  const urlQuery = searchParams.get('q') || ''
  const activeSort = searchParams.get('sort') || 'featured'
  const activePage = Math.max(1, Number(searchParams.get('page')) || 1)
  const activeMinPrice = searchParams.get('minPrice') || ''
  const activeMaxPrice = searchParams.get('maxPrice') || ''

  const [searchInput, setSearchInput] = useState(urlQuery)
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery)
  const [retryKey, setRetryKey] = useState(0)
  const [fetchState, setFetchState] = useState({
    requestKey: null,
    products: [],
    pagination: {
      page: 1,
      limit: 8,
      total: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
    error: '',
  })

  // Sync search input cleanly when URL query changes externally (e.g., SearchModal)
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery)
    setSearchInput(urlQuery)
  }

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '' || value === 'all') {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      })
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  // Debounce search typing into URL query param
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== urlQuery.trim()) {
        updateParams({ q: searchInput.trim(), page: null })
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, urlQuery, updateParams])

  const requestKey = `${activeCategory}|${urlQuery.trim()}|${activeMinPrice}|${activeMaxPrice}|${activeSort}|${activePage}|${retryKey}`

  useEffect(() => {
    let active = true
    fetchProducts({
      category: activeCategory === 'all' ? undefined : activeCategory,
      search: urlQuery.trim() || undefined,
      minPrice: activeMinPrice || undefined,
      maxPrice: activeMaxPrice || undefined,
      sort: activeSort,
      page: activePage,
      limit: 8,
    })
      .then((data) => {
        if (!active) return
        setFetchState({
          requestKey,
          products: data.products || [],
          pagination: data.pagination || {
            page: activePage,
            limit: 8,
            total: 0,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          },
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setFetchState((prev) => ({
          ...prev,
          requestKey,
          error: err?.response?.data?.message || 'Unable to load cakes from our bakery right now.',
        }))
      })

    return () => {
      active = false
    }
  }, [requestKey, activeCategory, urlQuery, activeMinPrice, activeMaxPrice, activeSort, activePage])

  const loading = fetchState.requestKey !== requestKey
  const products = fetchState.products
  const pagination = fetchState.pagination
  const error = fetchState.error

  const loadProducts = () => {
    setRetryKey((prev) => prev + 1)
  }

  const resetFilters = () => {
    setSearchInput('')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="bg-cream pb-20">
      {/* Header Banner */}
      <section className="border-b border-linen/70 bg-gradient-to-br from-cream via-cream-soft to-blush/50 py-14">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            Artisan Menu
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-cocoa sm:text-5xl">
            Shop Our Cakes
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cocoa-muted sm:text-base">
            Freshly baked cakes fetched live from our bakery catalog. Filter by occasion, flavor, or price range.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Controls Bar */}
        <div className="flex flex-col gap-4 rounded-3xl border border-linen bg-white p-5 shadow-[var(--shadow-soft)] lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search flavors or cakes..."
              aria-label="Search cakes"
              className="w-full rounded-full border border-linen bg-cream/60 py-2.5 pl-11 pr-9 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/70 focus:border-rose focus:bg-white"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  updateParams({ q: null, page: null })
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa-muted hover:text-cocoa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Price Range */}
            <div className="flex items-center gap-2 rounded-full border border-linen bg-cream/60 px-3.5 py-1.5 text-xs">
              <span className="font-medium text-cocoa-muted">₹</span>
              <input
                type="number"
                min="0"
                placeholder="Min"
                aria-label="Minimum price"
                value={activeMinPrice}
                onChange={(e) => updateParams({ minPrice: e.target.value, page: null })}
                className="w-16 bg-transparent py-1 text-xs font-medium text-cocoa outline-none placeholder:text-cocoa-muted/60"
              />
              <span className="text-cocoa-muted">–</span>
              <input
                type="number"
                min="0"
                placeholder="Max"
                aria-label="Maximum price"
                value={activeMaxPrice}
                onChange={(e) => updateParams({ maxPrice: e.target.value, page: null })}
                className="w-16 bg-transparent py-1 text-xs font-medium text-cocoa outline-none placeholder:text-cocoa-muted/60"
              />
            </div>

            {/* Sort */}
            <div className="inline-flex items-center gap-2 rounded-full border border-linen bg-cream/60 px-4 py-2 text-xs font-medium text-cocoa">
              <SlidersHorizontal className="h-3.5 w-3.5 text-rose" />
              <label htmlFor="sort-cakes" className="text-cocoa-muted">
                Sort:
              </label>
              <select
                id="sort-cakes"
                value={activeSort}
                onChange={(e) => updateParams({ sort: e.target.value, page: null })}
                className="bg-transparent font-semibold text-cocoa outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs font-medium text-cocoa-muted">
              {pagination.total} {pagination.total === 1 ? 'cake' : 'cakes'}
            </span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => updateParams({ category: 'all', page: null })}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              activeCategory === 'all'
                ? 'bg-cocoa text-white shadow-sm'
                : 'border border-linen bg-white text-cocoa hover:border-rose hover:bg-blush/50'
            }`}
          >
            All Cakes
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => updateParams({ category: cat.name, page: null })}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                activeCategory === cat.name
                  ? 'bg-cocoa text-white shadow-sm'
                  : 'border border-linen bg-white text-cocoa hover:border-rose hover:bg-blush/50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* States */}
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, idx) => (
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
          <div className="mt-12 rounded-3xl border border-rose/30 bg-white px-6 py-14 text-center shadow-[var(--shadow-soft)]">
            <AlertCircle className="mx-auto h-9 w-9 text-rose-dark" />
            <h2 className="font-display mt-3 text-2xl font-semibold text-cocoa">
              Could not load products
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">{error}</p>
            <button
              type="button"
              onClick={loadProducts}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-linen bg-white px-6 py-16 text-center shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-2xl font-semibold text-cocoa">
              No cakes match your filters
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">
              Try clearing your search, widening the price range, or picking another category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((cake) => (
                <ProductCard key={cake.id} product={cake} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => updateParams({ page: pagination.page - 1 })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-linen bg-white px-4 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <span className="text-xs font-medium text-cocoa-muted">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => updateParams({ page: pagination.page + 1 })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-linen bg-white px-4 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Shop
