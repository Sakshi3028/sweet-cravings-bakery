import { Heart, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/formatPrice'

function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore()

  if (!isWishlistOpen) return null

  const handleMoveToCart = (item) => {
    addToCart(item)
    toggleWishlist(item)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Wishlist">
      <div
        className="absolute inset-0 bg-cocoa-deep/40 backdrop-blur-[2px]"
        onClick={() => setIsWishlistOpen(false)}
      />

      <aside className="animate-slide-in-right relative z-10 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-linen px-6 py-5">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-rose" />
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Wishlist
            </h2>
            <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold text-rose-dark">
              {wishlist.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-full text-cocoa-muted transition hover:bg-blush hover:text-cocoa"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {wishlist.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
                <Heart className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-semibold text-cocoa">
                No saved cakes yet
              </h3>
              <p className="mt-2 max-w-xs text-sm text-cocoa-muted">
                Tap the heart icon on any cake to save your favorites for upcoming birthdays and celebrations.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsWishlistOpen(false)}
                className="mt-6 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-cocoa-deep"
              >
                Browse Menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {wishlist.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 rounded-2xl border border-linen/80 bg-white p-3.5 shadow-xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-semibold leading-snug text-cocoa">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-rose-dark">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item)}
                        aria-label={`Remove ${item.name} from wishlist`}
                        className="text-cocoa-muted transition hover:text-rose-dark"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        onClick={() => handleMoveToCart(item)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-cocoa px-4 py-1.5 text-[11px] font-semibold text-white transition hover:bg-cocoa-deep"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Move to Cart
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}

export default WishlistDrawer
