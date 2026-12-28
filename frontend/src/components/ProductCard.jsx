import { Heart, ShoppingBag, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice, getProductImage } from '../utils/formatPrice'

function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore()
  const [justAdded, setJustAdded] = useState(false)
  const wishlisted = isInWishlist(product.id)

  const imageSrc = getProductImage(product)
  const effectivePrice = getEffectivePrice(product)
  const hasDiscount = effectivePrice < product.price
  const ratingValue = Number(product.ratings ?? product.rating ?? 0)
  const reviewCount = product.numReviews ?? product.reviews ?? 0
  const productUrl = `/product/${product.slug || product.id}`
  const isOutOfStock = product.stock === 0 || product.isAvailable === false

  const handleAdd = () => {
    if (isOutOfStock) return
    addToCart(product)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1100)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-linen/80 bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[var(--shadow-card)]">
      <div className="relative aspect-square overflow-hidden bg-blush/40">
        <Link to={productUrl} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {hasDiscount ? (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-rose px-3 py-1 text-[11px] font-semibold tracking-wide text-white shadow-sm">
            {Math.round(((product.price - effectivePrice) / product.price) * 100)}% Off
          </span>
        ) : product.isFeatured ? (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-cocoa shadow-sm backdrop-blur-sm">
            Featured
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition-all duration-200 ${
            wishlisted
              ? 'scale-105 bg-rose text-white'
              : 'bg-white/90 text-cocoa hover:bg-blush hover:text-rose'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-rose">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-cocoa">
            <Star className="h-3.5 w-3.5 fill-honey text-honey" />
            <span>{ratingValue.toFixed(1)}</span>
            {reviewCount > 0 && (
              <span className="text-cocoa-muted">({reviewCount})</span>
            )}
          </div>
        </div>

        <Link to={productUrl}>
          <h3 className="font-display text-lg font-semibold leading-snug text-cocoa transition-colors group-hover:text-rose-dark">
            {product.name}
          </h3>
        </Link>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-cocoa-muted">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-bold text-cocoa">
                {formatPrice(effectivePrice)}
              </p>
              {hasDiscount && (
                <p className="text-xs text-cocoa-muted line-through">
                  {formatPrice(product.price)}
                </p>
              )}
            </div>
            {product.weight && (
              <p className="text-[11px] text-cocoa-muted">{product.weight}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold tracking-wide transition-all duration-200 ${
              isOutOfStock
                ? 'cursor-not-allowed bg-linen text-cocoa-muted'
                : justAdded
                  ? 'bg-rose text-white shadow-sm'
                  : 'bg-cocoa text-white hover:bg-cocoa-deep hover:shadow-md active:scale-95'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{isOutOfStock ? 'Sold Out' : justAdded ? 'Added!' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
