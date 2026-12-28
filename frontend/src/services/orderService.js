import api from './api'

export async function placeOrder(payload) {
  const { data } = await api.post('/orders', payload)
  return data
}

export async function fetchMyOrders() {
  const { data } = await api.get('/orders/my')
  return data
}
