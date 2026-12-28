import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api, { TOKEN_STORAGE_KEY } from '../services/api'

const AuthContext = createContext(null)

function readToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function writeToken(token) {
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

function extractApiError(err, fallbackMessage) {
  const data = err?.response?.data
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return {
      message: data.message || fallbackMessage,
      fieldErrors: data.errors.reduce((acc, item) => {
        if (item.field && item.message) {
          acc[item.field] = item.message
        }
        return acc
      }, {}),
    }
  }
  return {
    message: data?.message || err?.message || fallbackMessage,
    fieldErrors: {},
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readToken())
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(readToken()))
  const [error, setError] = useState(null)

  const navigate = useNavigate()
  const location = useLocation()

  const clearError = useCallback(() => setError(null), [])

  const logout = useCallback(() => {
    writeToken(null)
    setToken(null)
    setUser(null)
    setError(null)
  }, [])

  const fetchCurrentUser = useCallback(async () => {
    const storedToken = readToken()
    if (!storedToken) {
      setUser(null)
      setToken(null)
      setLoading(false)
      return null
    }

    setLoading(true)
    try {
      const { data } = await api.get('/auth/me')
      setUser(data.user)
      setToken(storedToken)
      setError(null)
      return data.user
    } catch {
      writeToken(null)
      setToken(null)
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Hydrate authenticated user on initial load when a sessionStorage token exists
  useEffect(() => {
    let active = true
    const storedToken = readToken()
    if (!storedToken) {
      return
    }

    api
      .get('/auth/me')
      .then(({ data }) => {
        if (!active) return
        setUser(data.user)
        setToken(storedToken)
      })
      .catch(() => {
        if (!active) return
        writeToken(null)
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Handle global 401 responses emitted by the Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null)
      setUser(null)
      setError('Your session has expired. Please log in again.')

      const onAuthPage =
        location.pathname === '/login' || location.pathname === '/register'
      if (!onAuthPage) {
        navigate('/login', {
          replace: true,
          state: { from: location },
        })
      }
    }

    window.addEventListener('sweet-cravings:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('sweet-cravings:unauthorized', handleUnauthorized)
  }, [location, navigate])

  const register = useCallback(async ({ name, email, phone, password, confirmPassword }) => {
    setError(null)
    try {
      const { data } = await api.post('/auth/register', {
        name,
        email,
        phone,
        password,
        confirmPassword,
      })

      writeToken(data.token)
      setToken(data.token)
      setUser(data.user)
      return { success: true, user: data.user, token: data.token }
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to create your account. Please try again.')
      setError(parsed.message)
      return { success: false, ...parsed }
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    setError(null)
    try {
      const { data } = await api.post('/auth/login', {
        email,
        password,
      })

      writeToken(data.token)
      setToken(data.token)
      setUser(data.user)
      return { success: true, user: data.user, token: data.token }
    } catch (err) {
      const parsed = extractApiError(err, 'Invalid email or password.')
      setError(parsed.message)
      return { success: false, ...parsed }
    }
  }, [])

  const updateProfile = useCallback(async ({ name, phone }) => {
    setError(null)
    try {
      const { data } = await api.put('/auth/profile', { name, phone })
      setUser(data.user)
      return { success: true, user: data.user, message: data.message }
    } catch (err) {
      const parsed = extractApiError(err, 'Could not update your profile. Please try again.')
      setError(parsed.message)
      return { success: false, ...parsed }
    }
  }, [])

  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === 'ADMIN',
    isCustomer: user?.role === 'CUSTOMER',
    register,
    login,
    logout,
    fetchCurrentUser,
    updateProfile,
    clearError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
