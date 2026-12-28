import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES } from '../data/bakeryData'
import { fetchProducts } from '../services/productService'
import CategoryCard from './CategoryCard'

function CategorySection() {
  const [counts, setCounts] = useState({})

  useEffect(() => {
    let active = true
    fetchProducts({ limit: 50 })
      .then((data) => {
        if (!active) return
        const nextCounts = {}
        for (const item of data.products || []) {
          nextCounts[item.category] = (nextCounts[item.category] || 0) + 1
        }
        setCounts(nextCounts)
      })
      .catch(() => {
        // Leave counts hidden gracefully if request fails
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section id="categories" className="scroll-mt-24 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
              Curated Collections
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-cocoa sm:text-4xl">
              Popular Cake Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cocoa transition hover:text-rose-dark"
          >
            <span>View all categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-5">
          {PRODUCT_CATEGORIES.map((category) => (
            <CategoryCard
              key={category.name}
              category={{ ...category, count: counts[category.name] || 0 }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategorySection
