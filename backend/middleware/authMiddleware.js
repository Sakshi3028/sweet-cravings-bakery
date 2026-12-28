import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const error = new Error('Not authorized, missing authentication token')
    error.statusCode = 401
    return next(error)
  }

  const token = authHeader.split(' ')[1]?.trim()

  if (!token) {
    const error = new Error('Not authorized, missing authentication token')
    error.statusCode = 401
    return next(error)
  }

  const secret = process.env.JWT_SECRET

  if (!secret) {
    return next(new Error('JWT_SECRET environment variable is not configured'))
  }

  let decoded
  try {
    decoded = jwt.verify(token, secret)
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Session expired, please log in again'
        : 'Not authorized, invalid authentication token'
    const error = new Error(message)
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

export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    const error = new Error('Not authorized')
    error.statusCode = 401
    return next(error)
  }

  if (!allowedRoles.includes(req.user.role)) {
    const error = new Error('Forbidden: insufficient permissions')
    error.statusCode = 403
    return next(error)
  }

  return next()
}
