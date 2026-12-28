import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/formatPrice'

const FREE_DELIVERY_THRESHOLD = 1500

function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore()
  const navigate = useNavigate()

  if (!isCartOpen) return null

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal)
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100)

  const handleCheckout = () => {
    setIsCartOpen(false)
    navigate('/checkout')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="absolute inset-0 bg-cocoa-deep/40 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="animate-slide-in-right relative z-10 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-linen px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-rose" />
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Your Cart
            </h2>
            <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold text-rose-dark">
              {cartCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full text-cocoa-muted transition hover:bg-blush hover:text-cocoa"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length > 0 && (
          <div className="border-b border-linen/70 bg-blush/35 px-6 py-3.5">
            <p className="text-xs font-medium text-cocoa">
              {remaining > 0
                ? `Add ${formatPrice(remaining)} more for complimentary chilled delivery.`
                : 'You unlocked complimentary chilled delivery!'}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-rose transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-semibold text-cocoa">
                Your cake box is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-cocoa-muted">
                Browse our freshly baked signature cakes and add your favorites to start your celebration.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-cocoa-deep"
              >
                Explore Cakes
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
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
                        <p className="mt-0.5 text-[11px] text-cocoa-muted">
                          {item.weight}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-cocoa-muted transition hover:text-rose-dark"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center gap-2 rounded-full border border-linen bg-cream px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-cocoa transition hover:bg-blush"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-semibold text-cocoa">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-cocoa transition hover:bg-blush"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-cocoa">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-linen bg-white px-6 py-5">
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-cocoa-muted">Subtotal</span>
              <span className="font-display text-xl font-bold text-cocoa">
                {formatPrice(cartSubtotal)}
              </span>
            </div>
            <p className="mb-4 text-[11px] text-cocoa-muted">
              Taxes and delivery slot selection are calculated at checkout.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-cocoa py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cocoa-deep"
            >
              Proceed to Checkout
            </button>
            <button
              type="button"
              onClick={clearCart}
              className="mt-2.5 w-full rounded-full py-2 text-xs font-medium text-cocoa-muted transition hover:text-rose-dark"
            >
              Clear cart
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
