import {
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES } from '../data/bakeryData'
import { toSlug } from '../utils/slugify'

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const LOCAL_IMAGE_PRESETS = [
  { label: 'Chocolate Truffle', path: '/images/chocolate-truffle.jpg' },
  { label: 'Red Velvet', path: '/images/red-velvet.jpg' },
  { label: 'Black Forest', path: '/images/black-forest.jpg' },
  { label: 'Vanilla Bean', path: '/images/vanilla-bean.jpg' },
  { label: 'Strawberry Rose', path: '/images/strawberry-rose.jpg' },
  { label: 'Wedding Tier', path: '/images/raspberry-wedding.jpg' },
  { label: 'Anniversary Heart', path: '/images/anniversary-heart.jpg' },
  { label: 'Premium Fondant', path: '/images/premium-fondant.jpg' },
]

function buildInitialState(initialProduct) {
  if (!initialProduct) {
    return {
      name: '',
      slug: '',
      description: '',
      price: '',
      discountPrice: '',
      category: 'Birthday',
      images: ['/images/vanilla-bean.jpg'],
      stock: '10',
      weight: '500g',
      flavor: '',
      ingredients: [],
      ratings: '4.8',
      isFeatured: false,
      isAvailable: true,
    }
  }

  return {
    name: initialProduct.name || '',
    slug: initialProduct.slug || '',
    description: initialProduct.description || '',
    price: initialProduct.price !== undefined ? String(initialProduct.price) : '',
    discountPrice:
      initialProduct.discountPrice !== null && initialProduct.discountPrice !== undefined
        ? String(initialProduct.discountPrice)
        : '',
    category: initialProduct.category || 'Birthday',
    images: Array.isArray(initialProduct.images) ? [...initialProduct.images] : [],
    stock: initialProduct.stock !== undefined ? String(initialProduct.stock) : '0',
    weight: initialProduct.weight || '',
    flavor: initialProduct.flavor || '',
    ingredients: Array.isArray(initialProduct.ingredients)
      ? [...initialProduct.ingredients]
      : [],
    ratings: initialProduct.ratings !== undefined ? String(initialProduct.ratings) : '0',
    isFeatured: Boolean(initialProduct.isFeatured),
    isAvailable: initialProduct.isAvailable !== false,
  }
}

function normalizePayload(form) {
  return {
    name: form.name.trim(),
    slug: toSlug(form.slug || form.name),
    description: form.description.trim(),
    price: Number(form.price),
    discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
    category: form.category,
    images: form.images.map((item) => item.trim()).filter(Boolean),
    stock: Number(form.stock),
    weight: form.weight.trim(),
    flavor: form.flavor.trim(),
    ingredients: form.ingredients.map((item) => item.trim()).filter(Boolean),
    ratings: form.ratings === '' ? 0 : Number(form.ratings),
    isFeatured: Boolean(form.isFeatured),
    isAvailable: Boolean(form.isAvailable),
  }
}

function computeChangedFields(originalProduct, nextPayload) {
  const original = {
    name: originalProduct.name || '',
    slug: originalProduct.slug || '',
    description: originalProduct.description || '',
    price: Number(originalProduct.price),
    discountPrice:
      originalProduct.discountPrice === null || originalProduct.discountPrice === undefined
        ? null
        : Number(originalProduct.discountPrice),
    category: originalProduct.category,
    images: Array.isArray(originalProduct.images) ? originalProduct.images : [],
    stock: Number(originalProduct.stock),
    weight: originalProduct.weight || '',
    flavor: originalProduct.flavor || '',
    ingredients: Array.isArray(originalProduct.ingredients) ? originalProduct.ingredients : [],
    ratings: Number(originalProduct.ratings || 0),
    isFeatured: Boolean(originalProduct.isFeatured),
    isAvailable: originalProduct.isAvailable !== false,
  }

  const diff = {}
  for (const key of Object.keys(nextPayload)) {
    const prevVal = original[key]
    const nextVal = nextPayload[key]
    if (Array.isArray(prevVal) || Array.isArray(nextVal)) {
      if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
        diff[key] = nextVal
      }
    } else if (prevVal !== nextVal) {
      diff[key] = nextVal
    }
  }
  return diff
}

function AdminProductForm({
  mode = 'create',
  initialProduct = null,
  submitting = false,
  serverError = '',
  serverFieldErrors = {},
  onSubmit,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialProduct))
  const [slugEditedManually, setSlugEditedManually] = useState(Boolean(initialProduct))
  const [imageInput, setImageInput] = useState('')
  const [ingredientInput, setIngredientInput] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [infoMessage, setInfoMessage] = useState('')

  const mergedErrors = { ...serverFieldErrors, ...fieldErrors }

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    setInfoMessage('')
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => {
      const nextValue = type === 'checkbox' ? checked : value
      const next = { ...prev, [name]: nextValue }
      if (name === 'name' && !slugEditedManually) {
        next.slug = toSlug(value)
      }
      return next
    })
    if (name === 'slug') {
      setSlugEditedManually(true)
    }
    clearFieldError(name)
  }

  const handleResetSlug = () => {
    setSlugEditedManually(false)
    setForm((prev) => ({ ...prev, slug: toSlug(prev.name) }))
    clearFieldError('slug')
  }

  const addImage = (rawUrl) => {
    const value = String(rawUrl || imageInput).trim()
    if (!value) return
    if (form.images.includes(value)) {
      setImageInput('')
      return
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, value] }))
    setImageInput('')
    clearFieldError('images')
  }

  const removeImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }))
    clearFieldError('images')
  }

  const addIngredients = () => {
    const items = ingredientInput
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
    if (items.length === 0) return
    setForm((prev) => {
      const unique = [...prev.ingredients]
      for (const item of items) {
        if (!unique.includes(item)) unique.push(item)
      }
      return { ...prev, ingredients: unique }
    })
    setIngredientInput('')
  }

  const removeIngredient = (index) => {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, idx) => idx !== index),
    }))
  }

  const validate = () => {
    const errors = {}
    const nameTrimmed = form.name.trim()
    const slugTrimmed = form.slug.trim()
    const priceNum = Number(form.price)
    const stockNum = Number(form.stock)
    const ratingNum = form.ratings === '' ? 0 : Number(form.ratings)

    if (nameTrimmed.length < 2 || nameTrimmed.length > 120) {
      errors.name = 'Product name must be between 2 and 120 characters.'
    }

    if (!slugTrimmed || !SLUG_REGEX.test(slugTrimmed)) {
      errors.slug = 'Use lowercase letters, numbers, and hyphens only.'
    }

    if (form.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters.'
    }

    if (form.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      errors.price = 'Enter a valid non-negative price.'
    }

    if (form.discountPrice !== '') {
      const discountNum = Number(form.discountPrice)
      if (Number.isNaN(discountNum) || discountNum < 0) {
        errors.discountPrice = 'Discount price must be a non-negative number.'
      } else if (!Number.isNaN(priceNum) && discountNum >= priceNum) {
        errors.discountPrice = 'Discount price must be lower than regular price.'
      }
    }

    if (form.stock === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
      errors.stock = 'Stock must be a whole number of 0 or greater.'
    }

    if (!form.weight.trim()) {
      errors.weight = 'Weight is required (e.g., 500g, 1 kg).'
    }

    if (!form.flavor.trim()) {
      errors.flavor = 'Flavor is required.'
    }

    if (Number.isNaN(ratingNum) || ratingNum < 0 || ratingNum > 5) {
      errors.ratings = 'Ratings must be between 0 and 5.'
    }

    if (form.images.length === 0) {
      errors.images = 'Add at least one product image URL or path.'
    }

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setInfoMessage('')

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    const normalized = normalizePayload(form)

    if (mode === 'edit' && initialProduct) {
      const changed = computeChangedFields(initialProduct, normalized)
      if (Object.keys(changed).length === 0) {
        setInfoMessage('No changes detected. Update at least one field to save.')
        return
      }
      await onSubmit(changed)
      return
    }

    await onSubmit(normalized)
  }

  const inputBase = (hasError) =>
    `w-full rounded-2xl border bg-cream/55 px-4 py-3 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:bg-white ${
      hasError ? 'border-rose' : 'border-linen focus:border-rose'
    }`

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-rose/40 bg-blush/70 px-5 py-3.5 text-sm font-medium text-rose-dark"
        >
          {serverError}
        </div>
      )}

      {infoMessage && (
        <div
          role="status"
          className="rounded-2xl border border-linen bg-white px-5 py-3.5 text-sm font-medium text-cocoa"
        >
          {infoMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Basic Info Card */}
          <div className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Basic Details
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="product-name" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Product Name *
                </label>
                <input
                  id="product-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g., Belgian Chocolate Hazelnut Cake"
                  className={inputBase(mergedErrors.name)}
                />
                {mergedErrors.name && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.name}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="product-slug" className="text-xs font-semibold text-cocoa">
                    URL Slug *
                  </label>
                  <button
                    type="button"
                    onClick={handleResetSlug}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-dark hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Auto-generate
                  </button>
                </div>
                <input
                  id="product-slug"
                  name="slug"
                  type="text"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="belgian-chocolate-hazelnut-cake"
                  className={inputBase(mergedErrors.slug)}
                />
                {mergedErrors.slug && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.slug}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="product-description" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Description *
                </label>
                <textarea
                  id="product-description"
                  name="description"
                  rows={4}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe sponge layers, frosting, textures, and finish..."
                  className={`${inputBase(mergedErrors.description)} resize-none`}
                />
                {mergedErrors.description && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">
                    {mergedErrors.description}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="product-flavor" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Flavor *
                </label>
                <input
                  id="product-flavor"
                  name="flavor"
                  type="text"
                  value={form.flavor}
                  onChange={handleChange}
                  placeholder="e.g., Dark Chocolate & Hazelnut"
                  className={inputBase(mergedErrors.flavor)}
                />
                {mergedErrors.flavor && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.flavor}</p>
                )}
              </div>

              <div>
                <label htmlFor="product-weight" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Weight *
                </label>
                <input
                  id="product-weight"
                  name="weight"
                  type="text"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="e.g., 500g, 1 kg, 1.5 kg"
                  className={inputBase(mergedErrors.weight)}
                />
                {mergedErrors.weight && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.weight}</p>
                )}
              </div>
            </div>
          </div>

          {/* Images Card */}
          <div className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Product Images
            </h2>
            <p className="mt-1 text-xs text-cocoa-muted">
              Add local paths like <code className="rounded bg-cream px-1.5 py-0.5">/images/chocolate-truffle.jpg</code> or external HTTPS image URLs.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addImage()
                  }
                }}
                placeholder="/images/chocolate-truffle.jpg or https://..."
                aria-label="Image URL or path"
                className={inputBase(mergedErrors.images)}
              />
              <button
                type="button"
                onClick={() => addImage()}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-blush px-5 py-3 text-xs font-semibold text-rose-dark transition hover:bg-blush-strong/80"
              >
                <ImagePlus className="h-4 w-4" />
                Add Image
              </button>
            </div>

            {/* Quick Local Presets */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {LOCAL_IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.path}
                  type="button"
                  onClick={() => addImage(preset.path)}
                  className="rounded-full border border-linen bg-cream/70 px-3 py-1 text-[11px] font-medium text-cocoa transition hover:border-rose hover:bg-blush/50"
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            {mergedErrors.images && (
              <p className="mt-2 text-xs font-medium text-rose-dark">{mergedErrors.images}</p>
            )}

            {form.images.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((url, idx) => (
                  <div
                    key={url + idx}
                    className="group relative overflow-hidden rounded-2xl border border-linen bg-cream"
                  >
                    <img
                      src={url}
                      alt={`Product preview ${idx + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label={`Remove image ${idx + 1}`}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-cocoa-deep/80 text-white transition hover:bg-rose-dark"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ingredients Card */}
          <div className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Ingredients
            </h2>
            <p className="mt-1 text-xs text-cocoa-muted">
              Enter ingredients separated by commas or press Add.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addIngredients()
                  }
                }}
                placeholder="e.g., Belgian dark chocolate, Fresh cream, Cultured butter"
                aria-label="Add ingredients"
                className={inputBase(false)}
              />
              <button
                type="button"
                onClick={addIngredients}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-blush px-5 py-3 text-xs font-semibold text-rose-dark transition hover:bg-blush-strong/80"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {form.ingredients.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {form.ingredients.map((item, idx) => (
                  <span
                    key={item + idx}
                    className="inline-flex items-center gap-1.5 rounded-full border border-linen bg-cream px-3.5 py-1.5 text-xs font-medium text-cocoa"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => removeIngredient(idx)}
                      aria-label={`Remove ${item}`}
                      className="text-cocoa-muted hover:text-rose-dark"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Pricing & Inventory */}
          <div className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Pricing &amp; Stock
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="product-price" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Price (INR ₹) *
                </label>
                <input
                  id="product-price"
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="899"
                  className={inputBase(mergedErrors.price)}
                />
                {mergedErrors.price && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.price}</p>
                )}
              </div>

              <div>
                <label htmlFor="product-discount" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Discount Price (INR ₹, optional)
                </label>
                <input
                  id="product-discount"
                  name="discountPrice"
                  type="number"
                  min="0"
                  step="1"
                  value={form.discountPrice}
                  onChange={handleChange}
                  placeholder="799"
                  className={inputBase(mergedErrors.discountPrice)}
                />
                {mergedErrors.discountPrice && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">
                    {mergedErrors.discountPrice}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="product-stock" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Stock Quantity *
                </label>
                <input
                  id="product-stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="15"
                  className={inputBase(mergedErrors.stock)}
                />
                {mergedErrors.stock && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.stock}</p>
                )}
              </div>

              <div>
                <label htmlFor="product-ratings" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Ratings (0 – 5)
                </label>
                <input
                  id="product-ratings"
                  name="ratings"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.ratings}
                  onChange={handleChange}
                  placeholder="4.8"
                  className={inputBase(mergedErrors.ratings)}
                />
                {mergedErrors.ratings && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">{mergedErrors.ratings}</p>
                )}
              </div>
            </div>
          </div>

          {/* Organization & Status */}
          <div className="rounded-3xl border border-linen bg-white p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-xl font-semibold text-cocoa">
              Category &amp; Status
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label htmlFor="product-category" className="mb-1.5 block text-xs font-semibold text-cocoa">
                  Category *
                </label>
                <select
                  id="product-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputBase(mergedErrors.category)}
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {mergedErrors.category && (
                  <p className="mt-1 text-xs font-medium text-rose-dark">
                    {mergedErrors.category}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-linen bg-cream/60 px-4 py-3.5 transition hover:border-rose/50">
                <div>
                  <p className="text-sm font-semibold text-cocoa">Featured Cake</p>
                  <p className="text-[11px] text-cocoa-muted">Highlight on the homepage</p>
                </div>
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleChange}
                  className="h-4 w-4 accent-rose"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-linen bg-cream/60 px-4 py-3.5 transition hover:border-rose/50">
                <div>
                  <p className="text-sm font-semibold text-cocoa">Available for Sale</p>
                  <p className="text-[11px] text-cocoa-muted">Visible and orderable in Shop</p>
                </div>
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={form.isAvailable}
                  onChange={handleChange}
                  className="h-4 w-4 accent-rose"
                />
              </label>
            </div>
          </div>

          {/* Submit Card */}
          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-cocoa-deep disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{mode === 'edit' ? 'Saving Changes...' : 'Creating Cake...'}</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{mode === 'edit' ? 'Save Changes' : 'Create Product'}</span>
                </>
              )}
            </button>

            <Link
              to="/admin/products"
              className="inline-flex w-full items-center justify-center rounded-full border border-linen bg-white py-3 text-sm font-semibold text-cocoa transition hover:bg-blush/50"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  )
}

export default AdminProductForm
