import User from '../models/User.js'
import { generateToken } from '../utils/generateToken.js'

const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

// POST /api/auth/register
export const register = async (req, res, next) => {
  const { name, email, phone, password } = req.body

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    const error = new Error('An account with this email already exists')
    error.statusCode = 409
    return next(error)
  }

  // Always force role to CUSTOMER; public registration can never create ADMIN accounts
  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: 'CUSTOMER',
    isActive: true,
  })

  const token = generateToken(user)

  return res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    token,
    user: formatUser(user),
  })
}

// POST /api/auth/login
export const login = async (req, res, next) => {
  const { email, password } = req.body

  const user = await User.findOne({ email }).select('+password')

  if (!user || !user.isActive) {
    const error = new Error('Invalid email or password')
    error.statusCode = 401
    return next(error)
  }

  const isMatch = await user.comparePassword(password)
  if (!isMatch) {
    const error = new Error('Invalid email or password')
    error.statusCode = 401
    return next(error)
  }

  const token = generateToken(user)

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: formatUser(user),
  })
}

// GET /api/auth/me
export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user),
  })
}

// PUT /api/auth/profile
export const updateProfile = async (req, res, next) => {
  const body = req.body || {}
  const allowedUpdates = {}

  if (typeof body.name === 'string') {
    allowedUpdates.name = body.name
  }

  if (typeof body.phone === 'string') {
    allowedUpdates.phone = body.phone
  }

  if (Object.keys(allowedUpdates).length === 0) {
    const error = new Error('Provide at least one field to update (name or phone)')
    error.statusCode = 400
    return next(error)
  }

  const user = await User.findById(req.user._id).select('-password')

  if (!user) {
    const error = new Error('User not found')
    error.statusCode = 404
    return next(error)
  }

  Object.assign(user, allowedUpdates)
  await user.save()

  return res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: formatUser(user),
  })
}
