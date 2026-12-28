import mongoose from 'mongoose'

export const PRODUCT_CATEGORIES = [
  'Birthday',
  'Chocolate',
  'Wedding',
  'Anniversary',
  'Designer Cakes',
]

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters long'],
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug may only contain lowercase letters, numbers, and hyphens',
      ],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      default: null,
      min: [0, 'Discount price cannot be negative'],
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true
          return value < this.price
        },
        message: 'Discount price must be lower than the regular price',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Category must be one of: Birthday, Chocolate, Wedding, Anniversary, Designer Cakes',
      },
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.every((url) => typeof url === 'string' && url.trim().length > 0)
        },
        message: 'Images must be an array of non-empty URL or path strings',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      default: 0,
      min: [0, 'Stock cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be a whole number',
      },
    },
    weight: {
      type: String,
      required: [true, 'Cake weight is required'],
      trim: true,
      maxlength: [40, 'Weight cannot exceed 40 characters'],
    },
    flavor: {
      type: String,
      required: [true, 'Cake flavor is required'],
      trim: true,
      maxlength: [80, 'Flavor cannot exceed 80 characters'],
    },
    ingredients: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    ratings: {
      type: Number,
      default: 0,
      min: [0, 'Ratings cannot be negative'],
      max: [5, 'Ratings cannot exceed 5'],
    },
    numReviews: {
      type: Number,
      default: 0,
      min: [0, 'Number of reviews cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Number of reviews must be a whole number',
      },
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
    toObject: {
      transform: (_doc, ret) => {
        delete ret.__v
        return ret
      },
    },
  },
)

// Indexes for fast filtering, featured lookup, and search
productSchema.index({ category: 1, isAvailable: 1, price: 1 })
productSchema.index({ isFeatured: 1, isAvailable: 1 })
productSchema.index({ name: 'text', description: 'text', flavor: 'text', category: 'text' })

const Product = mongoose.model('Product', productSchema)

export default Product
