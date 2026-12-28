import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function CategoryCard({ category }) {
  const count = category.count ?? 0

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.name)}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-linen/80 bg-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[var(--shadow-card)]"
    >
      <div className="relative aspect-[4/4.3] overflow-hidden bg-blush/50">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa-deep/75 via-cocoa-deep/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5 text-white">
          <div>
            <h3 className="font-display text-lg font-semibold leading-tight text-white">
              {category.name}
            </h3>
            {count > 0 && (
              <p className="mt-1 text-xs text-cream/90">
                {count} {count === 1 ? 'creation' : 'creations'}
              </p>
            )}
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-cocoa transition-all duration-300 group-hover:bg-blush group-hover:text-rose-dark">
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default CategoryCard
