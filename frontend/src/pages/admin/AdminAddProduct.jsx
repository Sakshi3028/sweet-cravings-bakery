import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdminProductForm from '../../components/AdminProductForm'
import { useStore } from '../../context/StoreContext'
import { createProduct } from '../../services/productService'

function AdminAddProduct() {
  const { showToast } = useStore()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [serverFieldErrors, setServerFieldErrors] = useState({})

  const handleCreate = async (payload) => {
    setSubmitting(true)
    setServerError('')
    setServerFieldErrors({})
    try {
      const data = await createProduct(payload)
      showToast(`Created "${data.product.name}" successfully!`)
      navigate('/admin/products', { replace: true })
    } catch (err) {
      const resp = err?.response?.data
      setServerError(resp?.message || 'Could not create product. Please check the form.')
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
          Add New Cake
        </h1>
        <p className="mt-1 text-sm text-cocoa-muted">
          Publish a new cake directly to the MongoDB catalog and customer storefront.
        </p>
      </div>

      <AdminProductForm
        mode="create"
        submitting={submitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={handleCreate}
      />
    </div>
  )
}

export default AdminAddProduct
