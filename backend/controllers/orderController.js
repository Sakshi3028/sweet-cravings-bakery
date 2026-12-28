import crypto from 'node:crypto'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'

const FREE_DELIVERY_THRESHOLD = 1500
const STANDARD_DELIVERY_FEE = 99

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `SC-${datePart}-${randomPart}`
}

const formatOrder = (doc) => ({
  id: doc._id.toString(),
  orderNumber: doc.orderNumber,
  user: doc.user ? doc.user.toString() : null,
  customer: doc.customer,
  deliveryAddress: doc.deliveryAddress,
  items: doc.items.map((item) => ({
    productId: item.product.toString(),
    name: item.name,
    slug: item.slug,
    image: item.image,
    weight: item.weight,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    lineTotal: item.lineTotal,
  })),
  subtotal: doc.subtotal,
  deliveryFee: doc.deliveryFee,
  totalAmount: doc.totalAmount,
  paymentMethod: doc.paymentMethod,
  status: doc.status,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
})

// POST /api/orders
export const createOrder = async (req, res, next) => {
  const { customer, deliveryAddress, items } = req.body || {}

  // Consolidate duplicate product IDs to prevent stock bypass
  const qtyByProductId = new Map()
  for (const item of items) {
    const id = String(item.productId)
    qtyByProductId.set(id, (qtyByProductId.get(id) || 0) + Number(item.quantity))
  }

  const decremented = []

  try {
    const orderItems = []
    let subtotal = 0

    for (const [productId, quantity] of qtyByProductId.entries()) {
      const product = await Product.findById(productId)

      if (!product) {
        const error = new Error('One of the cakes in your cart is no longer available.')
        error.statusCode = 404
        throw error
      }

      if (!product.isAvailable) {
        const error = new Error(`"${product.name}" is currently unavailable.`)
        error.statusCode = 400
        throw error
      }

      // Atomic conditional stock decrement
      const updated = await Product.findOneAndUpdate(
        {
          _id: product._id,
          isAvailable: true,
          stock: { $gte: quantity },
        },
        { $inc: { stock: -quantity } },
        { returnDocument: 'after' },
      )

      if (!updated) {
        const error = new Error(
          `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        )
        error.statusCode = 400
        throw error
      }

      decremented.push({ id: product._id, quantity })

      // Always compute prices server-side from MongoDB product record
      const unitPrice =
        product.discountPrice !== null &&
        product.discountPrice !== undefined &&
        product.discountPrice < product.price
          ? product.discountPrice
          : product.price

      const lineTotal = unitPrice * quantity
      subtotal += lineTotal

      orderItems.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '',
        weight: product.weight,
        unitPrice,
        quantity,
        lineTotal,
      })
    }

    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE
    const totalAmount = subtotal + deliveryFee

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user ? req.user._id : null,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email ? customer.email.trim().toLowerCase() : req.user?.email || '',
      },
      deliveryAddress: {
        street: deliveryAddress.street.trim(),
        city: deliveryAddress.city.trim(),
        state: deliveryAddress.state.trim(),
        postalCode: deliveryAddress.postalCode.trim(),
        notes: deliveryAddress.notes ? deliveryAddress.notes.trim() : '',
      },
      items: orderItems,
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod: 'CASH_ON_DELIVERY',
      status: 'PENDING',
    })

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: formatOrder(order),
    })
  } catch (error) {
    // Roll back any stock decrements if a later item or order creation fails
    for (const entry of decremented) {
      await Product.updateOne({ _id: entry.id }, { $inc: { stock: entry.quantity } })
    }
    return next(error)
  }
}

// GET /api/orders/my (protected)
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  return res.status(200).json({
    success: true,
    count: orders.length,
    orders: orders.map(formatOrder),
  })
}

// GET /api/orders/:id (protected — owner or ADMIN)
export const getOrderById = async (req, res, next) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid order identifier')
    error.statusCode = 400
    return next(error)
  }

  const order = await Order.findById(id)
  if (!order) {
    const error = new Error('Order not found')
    error.statusCode = 404
    return next(error)
  }

  const isOwner = order.user && order.user.toString() === req.user._id.toString()
  const isAdmin = req.user.role === 'ADMIN'

  if (!isOwner && !isAdmin) {
    const error = new Error('Forbidden: insufficient permissions')
    error.statusCode = 403
    return next(error)
  }

  return res.status(200).json({
    success: true,
    order: formatOrder(order),
  })
}
