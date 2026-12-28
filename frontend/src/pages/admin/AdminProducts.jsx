import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useStore } from '../../context/StoreContext'
import { PRODUCT_CATEGORIES } from '../../data/bakeryData'
import { deleteProduct, fetchProducts } from '../../services/productService'
import { formatPrice, getEffectivePrice, getProductImage } from '../../utils/formatPrice'

function AdminProducts() {
  const { showToast } = useStore()

  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('all')
  const [availability, setAvailability] = useState('all')
  const [page, setPage] = useState(1)
  const [retryKey, setRetryKey] = useState(0)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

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

  // Debounce search query
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== searchTerm) {
        setSearchTerm(searchInput.trim())
        setPage(1)
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, searchTerm])

  const requestKey = `${searchTerm}|${category}|${availability}|${page}|${retryKey}`

  useEffect(() => {
    let active = true
    const params = {
      search: searchTerm || undefined,
      category: category === 'all' ? undefined : category,
      available:
        availability === 'available'
          ? 'true'
          : availability === 'unavailable'
            ? 'false'
            : undefined,
      page,
      limit: 8,
      sort: 'newest',
    }

    fetchProducts(params)
      .then((data) => {
        if (!active) return
        setFetchState({
          requestKey,
          products: data.products || [],
          pagination: data.pagination || {
            page,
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
          error: err?.response?.data?.message || 'Unable to load products.',
        }))
      })

    return () => {
      active = false
    }
  }, [requestKey, searchTerm, category, availability, page])

  const loading = fetchState.requestKey !== requestKey
  const { products, pagination, error } = fetchState

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      showToast(`Deleted "${deleteTarget.name}"`)
      setDeleteTarget(null)
      if (products.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        setRetryKey((k) => k + 1)
      }
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to delete product.', 'info')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-cocoa">
            Manage Products
          </h1>
          <p className="mt-1 text-sm text-cocoa-muted">
            Create, edit, filter, and organize your bakery catalog.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-cocoa-deep"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-3xl border border-linen bg-white p-4 shadow-[var(--shadow-soft)] lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rose" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by cake name..."
            aria-label="Search products"
            className="w-full rounded-full border border-linen bg-cream/60 py-2.5 pl-11 pr-9 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:border-rose focus:bg-white"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('')
                setSearchTerm('')
                setPage(1)
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa-muted hover:text-cocoa"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by category"
            className="rounded-full border border-linen bg-cream/60 px-4 py-2 text-xs font-semibold text-cocoa outline-none transition focus:border-rose"
          >
            <option value="all">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by availability"
            className="rounded-full border border-linen bg-cream/60 px-4 py-2 text-xs font-semibold text-cocoa outline-none transition focus:border-rose"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>

          <span className="text-xs font-medium text-cocoa-muted">
            {pagination.total} {pagination.total === 1 ? 'item' : 'items'}
          </span>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3 rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)]">
          {[...Array(6)].map((_, idx) => (
            <div key={idx} className="h-16 animate-pulse rounded-2xl bg-cream" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-rose/30 bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <AlertCircle className="mx-auto h-9 w-9 text-rose-dark" />
          <p className="mt-3 text-sm font-medium text-cocoa">{error}</p>
          <button
            type="button"
            onClick={() => setRetryKey((k) => k + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-linen bg-white p-12 text-center shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-2xl font-semibold text-cocoa">
            No products found
          </h2>
          <p className="mt-2 text-sm text-cocoa-muted">
            Try adjusting your search or filters, or add a new cake creation.
          </p>
          <Link
            to="/admin/products/new"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
          >
            <PlusCircle className="h-4 w-4" />
            Add First Product
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-3xl border border-linen bg-white shadow-[var(--shadow-soft)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-linen bg-cream/60 text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-4 py-4">Category</th>
                    <th className="px-4 py-4">Price</th>
                    <th className="px-4 py-4">Stock</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linen/60">
                  {products.map((product) => {
                    const effective = getEffectivePrice(product)
                    const hasDiscount = effective < product.price
                    return (
                      <tr key={product.id} className="transition hover:bg-cream/40">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={getProductImage(product)}
                              alt={product.name}
                              className="h-12 w-12 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="truncate font-semibold text-cocoa">
                                  {product.name}
                                </p>
                                {product.isFeatured && (
                                  <Sparkles
                                    className="h-3.5 w-3.5 shrink-0 text-honey"
                                    aria-label="Featured"
                                  />
                                )}
                              </div>
                              <p className="truncate text-[11px] text-cocoa-muted">
                                /{product.slug} &middot; {product.weight}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-cocoa-muted">
                          {product.category}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-bold text-cocoa">{formatPrice(effective)}</p>
                          {hasDiscount && (
                            <p className="text-[11px] text-cocoa-muted line-through">
                              {formatPrice(product.price)}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold text-cocoa">
                          {product.stock === 0 ? (
                            <span className="text-[#9F3232]">0</span>
                          ) : (
                            product.stock
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              product.isAvailable && product.stock > 0
                                ? 'bg-[#E5F4EB] text-[#2A6F49]'
                                : 'bg-[#FBE4E4] text-[#9F3232]'
                            }`}
                          >
                            {!product.isAvailable
                              ? 'Hidden'
                              : product.stock === 0
                                ? 'Out of Stock'
                                : 'Available'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/product/${product.slug}`}
                              aria-label={`View ${product.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-linen bg-white text-cocoa-muted transition hover:border-rose hover:text-cocoa"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              to={`/admin/products/${product.id}/edit`}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex items-center gap-1 rounded-full border border-linen bg-white px-3 py-1.5 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product)}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex items-center gap-1 rounded-full border border-rose/30 bg-blush/50 px-3 py-1.5 text-xs font-semibold text-rose-dark transition hover:bg-rose hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Grid */}
          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col rounded-3xl border border-linen bg-white p-4 shadow-[var(--shadow-soft)]"
              >
                <div className="flex gap-3.5">
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose">
                      {product.category}
                    </p>
                    <h3 className="font-display truncate text-base font-semibold text-cocoa">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm font-bold text-cocoa">
                      {formatPrice(getEffectivePrice(product))}
                    </p>
                    <p className="text-[11px] text-cocoa-muted">
                      Stock: {product.stock} &middot;{' '}
                      {product.isAvailable ? 'Available' : 'Hidden'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 border-t border-linen pt-3">
                  <Link
                    to={`/admin/products/${product.id}/edit`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-linen bg-cream py-2 text-xs font-semibold text-cocoa"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(product)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-blush py-2 text-xs font-semibold text-rose-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-linen bg-white px-4 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50 disabled:cursor-not-allowed disabled:opacity-45"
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
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-full border border-linen bg-white px-4 py-2 text-xs font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" from the Sweet Cravings catalog? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default AdminProducts
