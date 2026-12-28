import express from 'express'
import {
  createProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  getProducts,
  updateProduct,
} from '../controllers/productController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'
import { validateRequest } from '../validators/authValidator.js'
import {
  createProductValidation,
  listProductsValidation,
  updateProductValidation,
} from '../validators/productValidator.js'

const router = express.Router()

// Public routes
router.get('/', listProductsValidation, validateRequest, getProducts)
router.get('/featured', getFeaturedProducts)
router.get('/slug/:slug', getProductBySlug)
router.get('/:id', getProductById)

// Admin-only routes
router.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  createProductValidation,
  validateRequest,
  createProduct,
)
router.put(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  updateProductValidation,
  validateRequest,
  updateProduct,
)
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteProduct)

export default router
