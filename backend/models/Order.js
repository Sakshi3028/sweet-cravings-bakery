import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    weight: {
      type: String,
      default: '',
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customer: {
      name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
        minlength: 2,
        maxlength: 80,
      },
      phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        maxlength: 20,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: '',
      },
    },
    deliveryAddress: {
      street: {
        type: String,
        required: [true, 'Street address is required'],
        trim: true,
        maxlength: 200,
      },
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        maxlength: 80,
      },
      state: {
        type: String,
        required: [true, 'State is required'],
        trim: true,
        maxlength: 80,
      },
      postalCode: {
        type: String,
        required: [true, 'Postal code is required'],
        trim: true,
        maxlength: 12,
      },
      notes: {
        type: String,
        trim: true,
        maxlength: 300,
        default: '',
      },
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.length > 0
        },
        message: 'Order must contain at least one item',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['CASH_ON_DELIVERY'],
      default: 'CASH_ON_DELIVERY',
    },
    status: {
      type: String,
      enum: [
        'PENDING',
        'CONFIRMED',
        'BAKING',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
      ],
      default: 'PENDING',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v
        return ret
      },
    },
  },
)

orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ createdAt: -1 })

const Order = mongoose.model('Order', orderSchema)

export default Order
