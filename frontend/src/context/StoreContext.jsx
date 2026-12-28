import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { getEffectivePrice, getProductImage } from '../utils/formatPrice'

const StoreContext = createContext(null)

const CART_STORAGE_KEY = 'sweet_cravings_cart'
const WISHLIST_STORAGE_KEY = 'sweet_cravings_wishlist'

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []))
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_STORAGE_KEY, []))
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isWishlistOpen, setIsWishlistOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isUserOpen, setIsUserOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors
    }
  }, [cart])

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist))
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const showToast = (message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone })
  }

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: getEffectivePrice(product),
          image: getProductImage(product),
          weight: product.weight || '500g',
          category: product.category,
          quantity: 1,
        },
      ]
    })
    showToast(`${product.name} added to your cart`)
  }

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const clearCart = () => {
    setCart([])
  }

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id)
      if (exists) {
        showToast(`Removed ${product.name} from wishlist`, 'info')
        return prev.filter((item) => item.id !== product.id)
      }
      showToast(`Saved ${product.name} to wishlist`)
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: getEffectivePrice(product),
          image: getProductImage(product),
          rating: product.ratings ?? product.rating ?? 0,
          weight: product.weight || '500g',
          category: product.category,
        },
      ]
    })
  }

  const isInWishlist = (id) => wishlist.some((item) => item.id === id)

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  )

  const value = {
    cart,
    wishlist,
    cartCount,
    cartSubtotal,
    wishlistCount: wishlist.length,
    isCartOpen,
    setIsCartOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isSearchOpen,
    setIsSearchOpen,
    isUserOpen,
    setIsUserOpen,
    toast,
    showToast,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isInWishlist,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return ctx
}
