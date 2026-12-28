import { body } from 'express-validator'

const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,20}$/
const POSTAL_REGEX = /^[A-Za-z0-9\s-]{4,12}$/

export const createOrderValidation = [
  body('customer.name')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Customer name must be between 2 and 80 characters'),

  body('customer.phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(PHONE_REGEX)
    .withMessage('Please provide a valid phone number'),

  body('customer.email')
    .optional({ values: 'falsy' })
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Please provide a valid email address'),

  body('deliveryAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Street address must be between 5 and 200 characters'),

  body('deliveryAddress.city')
    .trim()
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('City must be between 2 and 80 characters'),

  body('deliveryAddress.state')
    .trim()
    .notEmpty()
    .withMessage('State is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('State must be between 2 and 80 characters'),

  body('deliveryAddress.postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required')
    .matches(POSTAL_REGEX)
    .withMessage('Please provide a valid postal code'),

  body('deliveryAddress.notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 300 })
    .withMessage('Delivery notes cannot exceed 300 characters'),

  body('items')
    .isArray({ min: 1 })
    .withMessage('Cart must contain at least one item'),

  body('items.*.productId')
    .isMongoId()
    .withMessage('Each cart item must reference a valid product ID'),

  body('items.*.quantity')
    .isInt({ min: 1, max: 50 })
    .withMessage('Item quantity must be a whole number between 1 and 50')
    .toInt(),

  body('paymentMethod')
    .optional()
    .isIn(['CASH_ON_DELIVERY'])
    .withMessage('Only CASH_ON_DELIVERY is currently supported'),
]
