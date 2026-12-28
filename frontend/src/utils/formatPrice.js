const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatPrice(amount) {
  const numeric = Number(amount)
  if (Number.isNaN(numeric)) return inrFormatter.format(0)
  return inrFormatter.format(numeric)
}

export function getEffectivePrice(product) {
  if (!product) return 0
  if (
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice
  }
  return product.price
}

export function getProductImage(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) {
    return product.images[0]
  }
  return product?.image || '/images/chocolate-truffle.jpg'
}
