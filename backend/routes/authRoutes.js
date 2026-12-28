import express from 'express'
import {
  getMe,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import {
  loginValidation,
  registerValidation,
  updateProfileValidation,
  validateRequest,
} from '../validators/authValidator.js'

const router = express.Router()

router.post('/register', registerValidation, validateRequest, register)
router.post('/login', loginValidation, validateRequest, login)
router.get('/me', protect, getMe)
router.put('/profile', protect, updateProfileValidation, validateRequest, updateProfile)

export default router
