import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Heart,
  Loader2,
  ShoppingBag,
  Star,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { fetchProductBySlug } from '../services/productService'
import { formatPrice, getEffectivePrice, getProductImage } from '../utils/formatPrice'

function ProductDetails() {
  const { slug } = useParams()
  const { addToCart, toggleWishlist, isInWishlist } = useStore()

  const [state, setState] = useState({
    loadedSlug: null,
    product: null,
    error: '',
  })
  const [selectedImage, setSelectedImage] = useState(0)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    let active = true

    fetchProductBySlug(slug)
      .then((data) => {
        if (!active) return
        setState({
          loadedSlug: slug,
          product: data.product,
          error: '',
        })
        setSelectedImage(0)
      })
      .catch((err) => {
        if (!active) return
        setState({
          loadedSlug: slug,
          product: null,
          error:
            err?.response?.status === 404
              ? 'We could not find the cake you are looking for.'
              : err?.response?.data?.message || 'Unable to load cake details right now.',
        })
      })

    return () => {
      active = false
    }
  }, [slug])

  const loading = state.loadedSlug !== slug
  const product = state.product
  const error = state.error

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-linen bg-white px-10 py-8 shadow-[var(--shadow-soft)]">
          <Loader2 className="h-7 w-7 animate-spin text-rose" />
          <p className="text-sm font-medium text-cocoa-muted">Loading cake details...</p>
        </div>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16">
        <div className="max-w-md rounded-3xl border border-linen bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <AlertCircle className="mx-auto h-9 w-9 text-rose-dark" />
          <h1 className="font-display mt-3 text-2xl font-bold text-cocoa">
            Cake Not Found
          </h1>
          <p className="mt-2 text-sm text-cocoa-muted">{error}</p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
        </div>
      </section>
    )
  }

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [getProductImage(product)]
  const effectivePrice = getEffectivePrice(product)
  const hasDiscount = effectivePrice < product.price
  const wishlisted = isInWishlist(product.id)
  const isOutOfStock = product.stock === 0 || product.isAvailable === false

  const handleAdd = () => {
    if (isOutOfStock) return
    addToCart(product)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <div className="bg-cream pb-20 pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-xs text-cocoa-muted" aria-label="Breadcrumb">
          <Link to="/" className="transition hover:text-rose-dark">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="transition hover:text-rose-dark">
            Shop
          </Link>
          <span>/</span>
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="transition hover:text-rose-dark"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-cocoa">{product.name}</span>
        </nav>

        <div className="grid gap-10 rounded-[2.25rem] border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-12 lg:gap-12">
          {/* Images */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-linen/70 bg-blush/35">
              <img
                src={images[selectedImage] || images[0]}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
              {hasDiscount && (
                <span className="absolute left-4 top-4 rounded-full bg-rose px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
                  Save {Math.round(((product.price - effectivePrice) / product.price) * 100)}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3">
                {images.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`overflow-hidden rounded-2xl border-2 transition ${
                      idx === selectedImage ? 'border-rose' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-20 w-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-blush px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-rose-dark">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-cocoa">
                <Star className="h-4 w-4 fill-honey text-honey" />
                {Number(product.ratings || 0).toFixed(1)}
                <span className="text-xs text-cocoa-muted">
                  ({product.numReviews || 0} reviews)
                </span>
              </span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-bold leading-tight text-cocoa sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-3xl font-bold text-cocoa">
                {formatPrice(effectivePrice)}
              </p>
              {hasDiscount && (
                <p className="text-lg text-cocoa-muted line-through">
                  {formatPrice(product.price)}
                </p>
              )}
              <span className="text-xs font-medium text-cocoa-muted">
                ({product.weight})
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-cocoa-muted sm:text-base">
              {product.description}
            </p>

            {/* Quick Facts */}
            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-linen bg-cream/70 p-4 text-sm">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                  Flavor
                </dt>
                <dd className="mt-0.5 font-semibold text-cocoa">{product.flavor}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                  Weight
                </dt>
                <dd className="mt-0.5 font-semibold text-cocoa">{product.weight}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                  Availability
                </dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-cocoa">
                  <CheckCircle2
                    className={`h-4 w-4 ${isOutOfStock ? 'text-cocoa-muted' : 'text-rose'}`}
                  />
                  {isOutOfStock
                    ? 'Out of Stock'
                    : product.stock <= 5
                      ? `Only ${product.stock} left`
                      : `In Stock (${product.stock})`}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted">
                  Baked Fresh
                </dt>
                <dd className="mt-0.5 font-semibold text-cocoa">Same-day batch</dd>
              </div>
            </dl>

            {/* Ingredients */}
            {Array.isArray(product.ingredients) && product.ingredients.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-muted">
                  Key Ingredients
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.ingredients.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-linen bg-cream px-3.5 py-1 text-xs font-medium text-cocoa"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-semibold transition sm:flex-none sm:min-w-[220px] ${
                  isOutOfStock
                    ? 'cursor-not-allowed bg-linen text-cocoa-muted'
                    : justAdded
                      ? 'bg-rose text-white shadow-sm'
                      : 'bg-cocoa text-white shadow-[var(--shadow-soft)] hover:bg-cocoa-deep'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {isOutOfStock ? 'Out of Stock' : justAdded ? 'Added to Cart!' : 'Add to Cart'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`inline-flex items-center gap-2 rounded-full border px-6 py-4 text-sm font-semibold transition ${
                  wishlisted
                    ? 'border-rose bg-blush text-rose-dark'
                    : 'border-linen bg-white text-cocoa hover:border-rose hover:bg-blush/50'
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
                <span>{wishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetails
