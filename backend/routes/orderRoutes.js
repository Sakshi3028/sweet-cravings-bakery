import express from 'express'
import jwt from 'jsonwebtoken'
import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js'
import { protect } from '../middleware/authMiddleware.js'
import User from '../models/User.js'
import { validateRequest } from '../validators/authValidator.js'
import { createOrderValidation } from '../validators/orderValidator.js'

const router = express.Router()

// Attach authenticated user if a Bearer token is provided; reject invalid/expired tokens
const attachOptionalUser = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next()
  }

  const token = authHeader.split(' ')[1]?.trim()
  if (!token) {
    return next()
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    return next(new Error('JWT_SECRET environment variable is not configured'))
  }

  let decoded
  try {
    decoded = jwt.verify(token, secret)
  } catch (err) {
    const error = new Error(
      err.name === 'TokenExpiredError'
        ? 'Session expired, please log in again'
        : 'Not authorized, invalid authentication token',
    )
    error.statusCode = 401
    return next(error)
  }

  const user = await User.findById(decoded.sub).select('-password')
  if (!user || !user.isActive) {
    const error = new Error('Not authorized, account unavailable')
    error.statusCode = 401
    return next(error)
  }

  req.user = user
  return next()
}

router.post('/', attachOptionalUser, createOrderValidation, validateRequest, createOrder)
router.get('/my', protect, getMyOrders)
router.get('/:id', protect, getOrderById)

export default router
