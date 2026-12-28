import { body, query } from 'express-validator'
import { PRODUCT_CATEGORIES } from '../models/Product.js'

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const createProductValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters'),

  body('slug')
    .optional()
    .trim()
    .toLowerCase()
    .matches(SLUG_REGEX)
    .withMessage('Slug may only contain lowercase letters, numbers, and hyphens'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number')
    .toFloat(),

  body('discountPrice')
    .optional({ values: 'null' })
    .isFloat({ min: 0 })
    .withMessage('Discount price must be a non-negative number')
    .toFloat()
    .custom((value, { req }) => {
      if (value !== null && value !== undefined && Number(value) >= Number(req.body.price)) {
        throw new Error('Discount price must be lower than the regular price')
      }
      return true
    }),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(PRODUCT_CATEGORIES)
    .withMessage(`Category must be one of: ${PRODUCT_CATEGORIES.join(', ')}`),

  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),

  body('images.*')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each image entry must be a non-empty string'),

  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
    .toInt(),

  body('weight')
    .trim()
    .notEmpty()
    .withMessage('Weight is required')
    .isLength({ max: 40 })
    .withMessage('Weight cannot exceed 40 characters'),

  body('flavor')
    .trim()
    .notEmpty()
    .withMessage('Flavor is required')
    .isLength({ max: 80 })
    .withMessage('Flavor cannot exceed 80 characters'),

  body('ingredients')
    .optional()
    .isArray()
    .withMessage('Ingredients must be an array'),

  body('ingredients.*')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each ingredient must be a non-empty string'),

  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean')
    .toBoolean(),

  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean')
    .toBoolean(),

  body('ratings')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Ratings must be between 0 and 5')
    .toFloat(),

  body('numReviews')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Number of reviews must be a non-negative integer')
    .toInt(),
]

export const updateProductValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters'),

  body('slug')
    .optional()
    .trim()
    .toLowerCase()
    .matches(SLUG_REGEX)
    .withMessage('Slug may only contain lowercase letters, numbers, and hyphens'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number')
    .toFloat(),

  body('discountPrice')
    .optional({ values: 'null' })
    .isFloat({ min: 0 })
    .withMessage('Discount price must be a non-negative number')
    .toFloat(),

  body('category')
    .optional()
    .trim()
    .isIn(PRODUCT_CATEGORIES)
    .withMessage(`Category must be one of: ${PRODUCT_CATEGORIES.join(', ')}`),

  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),

  body('images.*')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each image entry must be a non-empty string'),

  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
    .toInt(),

  body('weight')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ max: 40 })
    .withMessage('Weight must be between 1 and 40 characters'),

  body('flavor')
    .optional()
    .trim()
    .notEmpty()
    .isLength({ max: 80 })
    .withMessage('Flavor must be between 1 and 80 characters'),

  body('ingredients')
    .optional()
    .isArray()
    .withMessage('Ingredients must be an array'),

  body('ingredients.*')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each ingredient must be a non-empty string'),

  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean')
    .toBoolean(),

  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean')
    .toBoolean(),

  body('ratings')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Ratings must be between 0 and 5')
    .toFloat(),

  body('numReviews')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Number of reviews must be a non-negative integer')
    .toInt(),
]

export const listProductsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
    .toInt(),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('minPrice must be a non-negative number')
    .toFloat(),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('maxPrice must be a non-negative number')
    .toFloat(),
]
