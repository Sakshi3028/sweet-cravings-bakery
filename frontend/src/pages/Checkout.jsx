import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Loader2,
  MapPin,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { placeOrder } from '../services/orderService'
import { formatPrice } from '../utils/formatPrice'

const FREE_DELIVERY_THRESHOLD = 1500
const STANDARD_DELIVERY_FEE = 99
const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,20}$/
const POSTAL_REGEX = /^[A-Za-z0-9\s-]{4,12}$/

function Checkout() {
  const { cart, cartSubtotal, clearCart, showToast } = useStore()
  const { user } = useAuth()

  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    notes: '',
  }))
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const deliveryFee = cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE
  const totalAmount = cartSubtotal + deliveryFee

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFormError('')
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const validate = () => {
    const errors = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.'
    }
    if (!form.phone.trim() || !PHONE_REGEX.test(form.phone.trim())) {
      errors.phone = 'Enter a valid phone number.'
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    if (!form.street.trim() || form.street.trim().length < 5) {
      errors.street = 'Enter a complete street address.'
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      errors.city = 'City is required.'
    }
    if (!form.state.trim() || form.state.trim().length < 2) {
      errors.state = 'State is required.'
    }
    if (!form.postalCode.trim() || !POSTAL_REGEX.test(form.postalCode.trim())) {
      errors.postalCode = 'Enter a valid postal code.'
    }
    if (cart.length === 0) {
      errors.cart = 'Your cart is empty.'
    }
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFormError(errors.cart || 'Please review the highlighted fields below.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        customer: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || undefined,
        },
        deliveryAddress: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          notes: form.notes.trim(),
        },
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        paymentMethod: 'CASH_ON_DELIVERY',
      }

      const data = await placeOrder(payload)
      setConfirmedOrder(data.order)
      // Clear cart ONLY after backend confirms order creation in MongoDB
      clearCart()
      showToast(`Order ${data.order.orderNumber} placed successfully!`)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      const resp = err?.response?.data
      setFormError(
        resp?.message || 'Could not place your order right now. Your cart items are safe.',
      )
      if (Array.isArray(resp?.errors)) {
        const mapped = {}
        for (const item of resp.errors) {
          if (item.field) {
            const shortKey = item.field.split('.').pop()
            mapped[shortKey] = item.message
          }
        }
        setFieldErrors(mapped)
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Order Success Confirmation View
  if (confirmedOrder) {
    return (
      <section className="bg-cream py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="animate-fade-up rounded-[2.25rem] border border-linen bg-white p-7 shadow-[var(--shadow-float)] sm:p-10">
            <div className="text-center">
              <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose-dark">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
                Order Confirmed
              </p>
              <h1 className="font-display mt-2 text-3xl font-bold text-cocoa sm:text-4xl">
                Thank You, {confirmedOrder.customer.name.split(' ')[0]}!
              </h1>
              <p className="mx-auto mt-2.5 max-w-md text-sm text-cocoa-muted">
                Your order has been saved and our bakers are getting ready to craft your celebration cakes.
              </p>
              <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-linen bg-cream px-5 py-2 text-xs font-semibold text-cocoa">
                <span>Order #{confirmedOrder.orderNumber}</span>
                <span className="text-linen">&bull;</span>
                <span className="text-rose-dark">{confirmedOrder.status}</span>
                <span className="text-linen">&bull;</span>
                <span>Cash on Delivery</span>
              </div>
            </div>

            <div className="mt-8 grid gap-6 border-t border-linen pt-7 sm:grid-cols-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-muted">
                  Customer
                </h2>
                <p className="mt-2 text-sm font-semibold text-cocoa">
                  {confirmedOrder.customer.name}
                </p>
                <p className="text-sm text-cocoa-muted">{confirmedOrder.customer.phone}</p>
                {confirmedOrder.customer.email && (
                  <p className="text-sm text-cocoa-muted">{confirmedOrder.customer.email}</p>
                )}
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-muted">
                  Delivery Address
                </h2>
                <p className="mt-2 text-sm text-cocoa">
                  {confirmedOrder.deliveryAddress.street}
                </p>
                <p className="text-sm text-cocoa-muted">
                  {confirmedOrder.deliveryAddress.city}, {confirmedOrder.deliveryAddress.state}{' '}
                  {confirmedOrder.deliveryAddress.postalCode}
                </p>
                {confirmedOrder.deliveryAddress.notes && (
                  <p className="mt-1 text-xs italic text-cocoa-muted">
                    Note: {confirmedOrder.deliveryAddress.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 border-t border-linen pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-muted">
                Ordered Cakes
              </h2>
              <ul className="mt-4 space-y-3">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-cream/65 p-3"
                  >
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-xl object-cover"
                        />
                      )}
                      <div>
                        <p className="font-display text-sm font-semibold text-cocoa">
                          {item.name}
                        </p>
                        <p className="text-xs text-cocoa-muted">
                          {item.weight} &middot; Qty {item.quantity} &times; {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-cocoa">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-6 space-y-2 border-t border-linen pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-cocoa-muted">Subtotal</dt>
                  <dd className="font-medium text-cocoa">{formatPrice(confirmedOrder.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-cocoa-muted">Chilled Delivery</dt>
                  <dd className="font-medium text-cocoa">
                    {confirmedOrder.deliveryFee === 0
                      ? 'Free'
                      : formatPrice(confirmedOrder.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-linen pt-3 text-base">
                  <dt className="font-semibold text-cocoa">Total Payable (COD)</dt>
                  <dd className="font-display text-xl font-bold text-cocoa">
                    {formatPrice(confirmedOrder.totalAmount)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/shop"
                className="rounded-full bg-cocoa px-7 py-3 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
              >
                Continue Shopping
              </Link>
              <Link
                to="/"
                className="rounded-full border border-linen bg-cream px-7 py-3 text-sm font-semibold text-cocoa transition hover:bg-blush/50"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // Empty Cart Guard
  if (cart.length === 0) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16">
        <div className="max-w-md rounded-3xl border border-linen bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h1 className="font-display text-2xl font-bold text-cocoa">
            Your Cart Is Empty
          </h1>
          <p className="mt-2 text-sm text-cocoa-muted">
            Add some freshly baked cakes before proceeding to checkout.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cocoa px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-cocoa-deep"
          >
            Browse Cakes
          </Link>
        </div>
      </section>
    )
  }

  const inputClass = (hasError) =>
    `w-full rounded-2xl border bg-cream/60 px-4 py-3 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
      hasError ? 'border-rose' : 'border-linen focus:border-rose'
    }`

  return (
    <div className="bg-cream pb-20 pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa-muted transition hover:text-rose-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Shopping
          </Link>
          <h1 className="font-display mt-2 text-3xl font-bold text-cocoa sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-cocoa-muted">
            Complete your delivery details below to place your Sweet Cravings order.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose/40 bg-blush/70 px-5 py-3.5 text-sm font-medium text-rose-dark"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-12">
          {/* Customer & Address Details */}
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-rose-dark">
                  <User className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl font-semibold text-cocoa">
                  Customer Details
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-name" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Clara Bennett"
                    className={inputClass(fieldErrors.name)}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Phone Number *
                  </label>
                  <input
                    id="checkout-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className={inputClass(fieldErrors.phone)}
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-email" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Email (Optional)
                  </label>
                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="clara@example.com"
                    className={inputClass(fieldErrors.email)}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.email}</p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-rose-dark">
                  <MapPin className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl font-semibold text-cocoa">
                  Delivery Address
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-street" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Street Address / Flat &amp; Landmark *
                  </label>
                  <input
                    id="checkout-street"
                    name="street"
                    type="text"
                    autoComplete="street-address"
                    value={form.street}
                    onChange={handleChange}
                    placeholder="42 Rosewater Residency, MG Road"
                    className={inputClass(fieldErrors.street)}
                  />
                  {fieldErrors.street && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.street}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-city" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Bengaluru"
                    className={inputClass(fieldErrors.city)}
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.city}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-state" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    State *
                  </label>
                  <input
                    id="checkout-state"
                    name="state"
                    type="text"
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="Karnataka"
                    className={inputClass(fieldErrors.state)}
                  />
                  {fieldErrors.state && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">{fieldErrors.state}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Postal Code (PIN) *
                  </label>
                  <input
                    id="checkout-postal"
                    name="postalCode"
                    type="text"
                    autoComplete="postal-code"
                    value={form.postalCode}
                    onChange={handleChange}
                    placeholder="560001"
                    className={inputClass(fieldErrors.postalCode)}
                  />
                  {fieldErrors.postalCode && (
                    <p className="mt-1 text-xs font-medium text-rose-dark">
                      {fieldErrors.postalCode}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-notes" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Cake Message / Delivery Notes (Optional)
                  </label>
                  <textarea
                    id="checkout-notes"
                    name="notes"
                    rows={3}
                    value={form.notes}
                    onChange={handleChange}
                    placeholder='e.g., Write "Happy Birthday!" on the cake, ring doorbell twice.'
                    className={`${inputClass(fieldErrors.notes)} resize-none`}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)]">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-rose-dark">
                  <Banknote className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-cocoa">
                    Payment Method
                  </h2>
                  <p className="mt-1 text-sm font-medium text-cocoa">
                    Cash on Delivery (COD)
                  </p>
                  <p className="mt-0.5 text-xs text-cocoa-muted">
                    Pay directly upon chilled delivery. Online payment gateways are not enabled yet.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-7">
              <h2 className="font-display text-2xl font-semibold text-cocoa">
                Order Summary
              </h2>

              <ul className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl bg-cream/65 p-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display truncate text-sm font-semibold text-cocoa">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-cocoa-muted">
                        {item.weight} &middot; Qty {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-cocoa">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-6 space-y-2.5 border-t border-linen pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-cocoa-muted">Subtotal</dt>
                  <dd className="font-semibold text-cocoa">{formatPrice(cartSubtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1.5 text-cocoa-muted">
                    <Truck className="h-3.5 w-3.5 text-rose" />
                    Chilled Delivery
                  </dt>
                  <dd className="font-semibold text-cocoa">
                    {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-linen pt-3 text-base">
                  <dt className="font-semibold text-cocoa">Total</dt>
                  <dd className="font-display text-2xl font-bold text-cocoa">
                    {formatPrice(totalAmount)}
                  </dd>
                </div>
              </dl>

              <p className="mt-2 text-[11px] text-cocoa-muted">
                Final totals and stock availability are verified by the server when you place your order.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-4 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-cocoa-deep disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <span>Place Order &middot; {formatPrice(totalAmount)}</span>
                )}
              </button>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}

export default Checkout
