export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let statusCode =
    err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500)
  let message = err.message || 'Internal Server Error'

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0]
    message =
      field === 'email'
        ? 'An account with this email already exists'
        : field === 'slug'
          ? 'A product with this slug already exists'
          : 'Duplicate value violates unique constraint'
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors || {})
      .map((item) => item.message)
      .join(', ') || 'Validation error'
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid resource identifier'
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Not authorized, invalid authentication token'
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Session expired, please log in again'
  }

  const response = {
    success: false,
    message,
  }

  if (process.env.NODE_ENV === 'development' && err.stack && statusCode === 500) {
    response.stack = err.stack
  }

  res.status(statusCode).json(response)
}
