import api from './api'

export async function fetchProducts(params = {}) {
  const cleaned = Object.entries(params).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      acc[key] = value
    }
    return acc
  }, {})

  const { data } = await api.get('/products', { params: cleaned })
  return data
}

export async function fetchFeaturedProducts(limit = 8) {
  const { data } = await api.get('/products/featured', { params: { limit } })
  return data
}

export async function fetchProductBySlug(slug) {
  const { data } = await api.get(`/products/slug/${encodeURIComponent(slug)}`)
  return data
}

export async function fetchProductById(id) {
  const { data } = await api.get(`/products/${encodeURIComponent(id)}`)
  return data
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload)
  return data
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${encodeURIComponent(id)}`, payload)
  return data
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${encodeURIComponent(id)}`)
  return data
}
