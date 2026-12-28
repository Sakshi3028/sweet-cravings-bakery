import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Package,
  PackageX,
  Pencil,
  PlusCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES } from '../../data/bakeryData'
import { fetchProducts } from '../../services/productService'
import { formatPrice, getEffectivePrice, getProductImage } from '../../utils/formatPrice'

async function fetchAllProductsForStats() {
  const first = await fetchProducts({ page: 1, limit: 50, sort: 'newest' })
  const all = [...(first.products || [])]
  const totalPages = first.pagination?.totalPages || 1

  for (let p = 2; p <= totalPages; p += 1) {
    const next = await fetchProducts({ page: p, limit: 50, sort: 'newest' })
    all.push(...(next.products || []))
  }

  return {
    total: first.pagination?.total ?? all.length,
    items: all,
  }
}

function AdminDashboard() {
  const [retryKey, setRetryKey] = useState(0)
  const [state, setState] = useState({
    loadedKey: null,
    total: 0,
    products: [],
    error: '',
  })

  useEffect(() => {
    let active = true
    fetchAllProductsForStats()
      .then(({ total, items }) => {
        if (!active) return
        setState({
          loadedKey: retryKey,
          total,
          products: items,
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setState({
          loadedKey: retryKey,
          total: 0,
          products: [],
          error: err?.response?.data?.message || 'Unable to load dashboard metrics right now.',
        })
      })

    return () => {
      active = false
    }
  }, [retryKey])

  const loading = state.loadedKey !== retryKey
  const products = state.products
  const featuredCount = products.filter((p) => p.isFeatured).length
  const availableCount = products.filter((p) => p.isAvailable && p.stock > 0).length
  const outOfStockCount = products.filter((p) => p.stock === 0 || !p.isAvailable).length
  const recentProducts = products.slice(0, 6)

  const categoryCounts = PRODUCT_CATEGORIES.map((cat) => ({
    name: cat.name,
    count: products.filter((p) => p.category === cat.name).length,
  }))

  const stats = [
    {
      label: 'Total Products',
      value: state.total,
      icon: Package,
      tone: 'bg-blush text-rose-dark',
    },
    {
      label: 'Featured Products',
      value: featuredCount,
      icon: Sparkles,
      tone: 'bg-[#FEF3D9] text-[#A46D14]',
    },
    {
      label: 'Available Products',
      value: availableCount,
      icon: CheckCircle2,
      tone: 'bg-[#E5F4EB] text-[#2A6F49]',
    },
    {
      label: 'Out of Stock',
      value: outOfStockCount,
      icon: PackageX,
      tone: 'bg-[#FBE4E4] text-[#9F3232]',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-cocoa">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-cocoa-muted">
            Live snapshot of your Sweet Cravings cake inventory and featured creations.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-cocoa-deep"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add New Cake</span>
        </Link>
      </div>

      {state.error ? (
        <div className="rounded-3xl border border-rose/30 bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <AlertCircle className="mx-auto h-9 w-9 text-rose-dark" />
          <p className="mt-3 text-sm font-medium text-cocoa">{state.error}</p>
          <button
            type="button"
            onClick={() => setRetryKey((k) => k + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, tone }) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)]"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-muted">
                    {label}
                  </p>
                  {loading ? (
                    <div className="mt-2.5 h-8 w-14 animate-pulse rounded-lg bg-blush/60" />
                  ) : (
                    <p className="font-display mt-1.5 text-3xl font-bold text-cocoa">
                      {value}
                    </p>
                  )}
                </div>
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                  <Icon className="h-6 w-6" />
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-12">
            {/* Recent Products Table */}
            <section className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] xl:col-span-8">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-cocoa">
                    Recent Products
                  </h2>
                  <p className="text-xs text-cocoa-muted">
                    Latest additions in your MongoDB bakery catalog.
                  </p>
                </div>
                <Link
                  to="/admin/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-dark hover:underline"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, idx) => (
                    <div key={idx} className="h-14 animate-pulse rounded-2xl bg-cream" />
                  ))}
                </div>
              ) : recentProducts.length === 0 ? (
                <div className="rounded-2xl bg-cream/70 p-10 text-center">
                  <p className="font-display text-lg font-semibold text-cocoa">
                    No cakes yet
                  </p>
                  <p className="mt-1 text-xs text-cocoa-muted">
                    Add your first cake to populate the storefront.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-linen text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                        <th className="pb-3 pr-3">Cake</th>
                        <th className="pb-3 pr-3">Category</th>
                        <th className="pb-3 pr-3">Price</th>
                        <th className="pb-3 pr-3">Stock</th>
                        <th className="pb-3 pr-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-linen/60">
                      {recentProducts.map((cake) => {
                        const effectivePrice = getEffectivePrice(cake)
                        const available = cake.isAvailable && cake.stock > 0
                        return (
                          <tr key={cake.id} className="transition hover:bg-cream/50">
                            <td className="py-3.5 pr-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={getProductImage(cake)}
                                  alt={cake.name}
                                  className="h-11 w-11 shrink-0 rounded-xl object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-cocoa">
                                    {cake.name}
                                  </p>
                                  <p className="truncate text-[11px] text-cocoa-muted">
                                    {cake.weight}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 pr-3 text-xs text-cocoa-muted">
                              {cake.category}
                            </td>
                            <td className="py-3.5 pr-3 font-semibold text-cocoa">
                              {formatPrice(effectivePrice)}
                            </td>
                            <td className="py-3.5 pr-3 text-xs font-medium text-cocoa">
                              {cake.stock}
                            </td>
                            <td className="py-3.5 pr-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  available
                                    ? 'bg-[#E5F4EB] text-[#2A6F49]'
                                    : 'bg-[#FBE4E4] text-[#9F3232]'
                                }`}
                              >
                                {available ? 'Available' : 'Out / Hidden'}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <Link
                                to={`/admin/products/${cake.id}/edit`}
                                className="inline-flex items-center gap-1 rounded-full border border-linen bg-white px-3 py-1.5 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50"
                              >
                                <Pencil className="h-3 w-3" />
                                Edit
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Category Breakdown */}
            <section className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] xl:col-span-4">
              <h2 className="font-display text-xl font-semibold text-cocoa">
                By Category
              </h2>
              <p className="text-xs text-cocoa-muted">
                Distribution across your 5 bakery collections.
              </p>

              <div className="mt-6 space-y-4">
                {loading
                  ? [...Array(5)].map((_, idx) => (
                      <div key={idx} className="h-8 animate-pulse rounded-xl bg-cream" />
                    ))
                  : categoryCounts.map((cat) => {
                      const pct =
                        state.total > 0 ? Math.round((cat.count / state.total) * 100) : 0
                      return (
                        <div key={cat.name}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="font-semibold text-cocoa">{cat.name}</span>
                            <span className="text-cocoa-muted">
                              {cat.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-blush/60">
                            <div
                              className="h-full rounded-full bg-rose transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminDashboard
