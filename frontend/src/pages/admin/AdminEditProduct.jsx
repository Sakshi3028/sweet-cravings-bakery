import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdminProductForm from '../../components/AdminProductForm'
import { useStore } from '../../context/StoreContext'
import { fetchProductById, updateProduct } from '../../services/productService'

function AdminEditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useStore()

  const [state, setState] = useState({
    loadedId: null,
    product: null,
    error: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [serverFieldErrors, setServerFieldErrors] = useState({})

  useEffect(() => {
    let active = true
    fetchProductById(id)
      .then((data) => {
        if (!active) return
        setState({ loadedId: id, product: data.product, error: '' })
      })
      .catch((err) => {
        if (!active) return
        setState({
          loadedId: id,
          product: null,
          error: err?.response?.data?.message || 'Unable to load product for editing.',
        })
      })

    return () => {
      active = false
    }
  }, [id])

  const loading = state.loadedId !== id
  const product = state.product

  const handleUpdate = async (changedFields) => {
    setSubmitting(true)
    setServerError('')
    setServerFieldErrors({})
    try {
      const data = await updateProduct(id, changedFields)
      setState({ loadedId: id, product: data.product, error: '' })
      showToast(`Updated "${data.product.name}" successfully!`)
      navigate('/admin/products', { replace: true })
    } catch (err) {
      const resp = err?.response?.data
      setServerError(resp?.message || 'Could not update product. Please check the form.')
      if (Array.isArray(resp?.errors)) {
        const mapped = resp.errors.reduce((acc, item) => {
          if (item.field && item.message) acc[item.field] = item.message
          return acc
        }, {})
        setServerFieldErrors(mapped)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa-muted transition hover:text-rose-dark"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>
        <h1 className="font-display mt-2 text-3xl font-bold text-cocoa">
          Edit Product
        </h1>
        <p className="mt-1 text-sm text-cocoa-muted">
          Only modified fields will be sent to the API when saving.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center rounded-3xl border border-linen bg-white p-10 shadow-[var(--shadow-soft)]">
          <Loader2 className="mr-2.5 h-6 w-6 animate-spin text-rose" />
          <span className="text-sm font-medium text-cocoa-muted">
            Loading product details...
          </span>
        </div>
      ) : state.error || !product ? (
        <div className="rounded-3xl border border-rose/30 bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <AlertCircle className="mx-auto h-9 w-9 text-rose-dark" />
          <p className="mt-3 text-sm font-medium text-cocoa">
            {state.error || 'Product not found.'}
          </p>
          <Link
            to="/admin/products"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
          >
            Back to Products
          </Link>
        </div>
      ) : (
        <AdminProductForm
          key={product.id + product.updatedAt}
          mode="edit"
          initialProduct={product}
          submitting={submitting}
          serverError={serverError}
          serverFieldErrors={serverFieldErrors}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  )
}

export default AdminEditProduct
