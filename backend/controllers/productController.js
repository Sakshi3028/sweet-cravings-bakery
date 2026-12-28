import mongoose from 'mongoose'
import Product, { PRODUCT_CATEGORIES } from '../models/Product.js'

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const toSlug = (text) =>
  String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const normalizeCategory = (raw) => {
  if (!raw) return null
  const value = String(raw).trim().toLowerCase()
  if (value === 'all') return null
  if (value === 'designer' || value === 'designer-cakes' || value === 'designer cakes') {
    return 'Designer Cakes'
  }
  const match = PRODUCT_CATEGORIES.find((cat) => cat.toLowerCase() === value)
  return match || raw
}

const formatProduct = (doc) => ({
  id: doc._id.toString(),
  name: doc.name,
  slug: doc.slug,
  description: doc.description,
  price: doc.price,
  discountPrice: doc.discountPrice ?? null,
  category: doc.category,
  images: doc.images || [],
  stock: doc.stock,
  weight: doc.weight,
  flavor: doc.flavor,
  ingredients: doc.ingredients || [],
  isFeatured: doc.isFeatured,
  isAvailable: doc.isAvailable,
  ratings: doc.ratings,
  numReviews: doc.numReviews,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
})

const SORT_MAP = {
  featured: { isFeatured: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  rating: { ratings: -1, numReviews: -1 },
}

const ALLOWED_PRODUCT_FIELDS = [
  'name',
  'slug',
  'description',
  'price',
  'discountPrice',
  'category',
  'images',
  'stock',
  'weight',
  'flavor',
  'ingredients',
  'isFeatured',
  'isAvailable',
  'ratings',
  'numReviews',
]

const pickAllowedFields = (source) => {
  const result = {}
  for (const field of ALLOWED_PRODUCT_FIELDS) {
    if (source[field] !== undefined) {
      result[field] = source[field]
    }
  }
  return result
}

// GET /api/products
export const getProducts = async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 12
  const skip = (page - 1) * limit

  const filter = {}

  const normalizedCategory = normalizeCategory(req.query.category)
  if (normalizedCategory) {
    filter.category = normalizedCategory
  }

  if (req.query.featured === 'true') {
    filter.isFeatured = true
  } else if (req.query.featured === 'false') {
    filter.isFeatured = false
  }

  if (req.query.available === 'true') {
    filter.isAvailable = true
  } else if (req.query.available === 'false') {
    filter.isAvailable = false
  }

  if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
    const priceConditions = []
    if (req.query.minPrice !== undefined) {
      priceConditions.push({
        $gte: [{ $ifNull: ['$discountPrice', '$price'] }, Number(req.query.minPrice)],
      })
    }
    if (req.query.maxPrice !== undefined) {
      priceConditions.push({
        $lte: [{ $ifNull: ['$discountPrice', '$price'] }, Number(req.query.maxPrice)],
      })
    }
    filter.$expr = priceConditions.length === 1 ? priceConditions[0] : { $and: priceConditions }
  }

  const searchTerm = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), 'i')
    filter.$or = [
      { name: regex },
      { description: regex },
      { flavor: regex },
      { category: regex },
    ]
  }

  const sort = SORT_MAP[req.query.sort] || SORT_MAP.featured

  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ])

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return res.status(200).json({
    success: true,
    products: items.map(formatProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  })
}

// GET /api/products/featured
export const getFeaturedProducts = async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 8))

  const items = await Product.find({ isFeatured: true, isAvailable: true })
    .sort({ ratings: -1, createdAt: -1 })
    .limit(limit)

  return res.status(200).json({
    success: true,
    count: items.length,
    products: items.map(formatProduct),
  })
}

// GET /api/products/:id
export const getProductById = async (req, res, next) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid product identifier')
    error.statusCode = 400
    return next(error)
  }

  const product = await Product.findById(id)

  if (!product) {
    const error = new Error('Product not found')
    error.statusCode = 404
    return next(error)
  }

  return res.status(200).json({
    success: true,
    product: formatProduct(product),
  })
}

// GET /api/products/slug/:slug
export const getProductBySlug = async (req, res, next) => {
  const slug = String(req.params.slug || '').trim().toLowerCase()

  const product = await Product.findOne({ slug })

  if (!product) {
    const error = new Error('Product not found')
    error.statusCode = 404
    return next(error)
  }

  return res.status(200).json({
    success: true,
    product: formatProduct(product),
  })
}

// POST /api/products (ADMIN)
export const createProduct = async (req, res, next) => {
  const payload = pickAllowedFields(req.body || {})
  payload.slug = payload.slug ? toSlug(payload.slug) : toSlug(payload.name)

  if (!payload.slug) {
    const error = new Error('Could not generate a valid slug from product name')
    error.statusCode = 400
    return next(error)
  }

  const existing = await Product.findOne({ slug: payload.slug })
  if (existing) {
    const error = new Error('A product with this slug already exists')
    error.statusCode = 409
    return next(error)
  }

  const product = await Product.create(payload)

  return res.status(201).json({
    success: true,
    message: 'Product created successfully',
    product: formatProduct(product),
  })
}

// PUT /api/products/:id (ADMIN)
export const updateProduct = async (req, res, next) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid product identifier')
    error.statusCode = 400
    return next(error)
  }

  const product = await Product.findById(id)
  if (!product) {
    const error = new Error('Product not found')
    error.statusCode = 404
    return next(error)
  }

  const updates = pickAllowedFields(req.body || {})

  if (Object.keys(updates).length === 0) {
    const error = new Error('Provide at least one valid product field to update')
    error.statusCode = 400
    return next(error)
  }

  if (updates.slug !== undefined) {
    updates.slug = toSlug(updates.slug)
    const duplicate = await Product.findOne({ slug: updates.slug, _id: { $ne: product._id } })
    if (duplicate) {
      const error = new Error('A product with this slug already exists')
      error.statusCode = 409
      return next(error)
    }
  }

  const effectivePrice = updates.price !== undefined ? updates.price : product.price
  const effectiveDiscount =
    updates.discountPrice !== undefined ? updates.discountPrice : product.discountPrice

  if (effectiveDiscount !== null && effectiveDiscount !== undefined && effectiveDiscount >= effectivePrice) {
    const error = new Error('Discount price must be lower than the regular price')
    error.statusCode = 400
    return next(error)
  }

  Object.assign(product, updates)
  await product.save()

  return res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    product: formatProduct(product),
  })
}

// DELETE /api/products/:id (ADMIN)
export const deleteProduct = async (req, res, next) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid product identifier')
    error.statusCode = 400
    return next(error)
  }

  const product = await Product.findByIdAndDelete(id)

  if (!product) {
    const error = new Error('Product not found')
    error.statusCode = 404
    return next(error)
  }

  return res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    deletedId: product._id.toString(),
  })
}
