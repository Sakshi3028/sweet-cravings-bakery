import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'sweet_cravings_token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

api.interceptors.request.use(
  (config) => {
    try {
      const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
      if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // Ignore storage access errors
    }
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthCredentialRequest =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthCredentialRequest) {
      let hadToken = false
      try {
        hadToken = Boolean(window.sessionStorage.getItem(TOKEN_STORAGE_KEY))
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }

      if (hadToken) {
        window.dispatchEvent(new CustomEvent('sweet-cravings:unauthorized'))
      }
    }

    return Promise.reject(error)
  },
)

export default api
