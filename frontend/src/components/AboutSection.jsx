import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { storyImage } from '../data/bakeryData'

function AboutSection() {
  return (
    <section className="bg-cream-soft py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-6">
          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-[var(--shadow-float)]">
              <img
                src={storyImage}
                alt="Artisan pastry chef finishing a pastel pink buttercream cake in a sunlit bakery"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 right-4 rounded-2xl bg-cocoa-deep px-6 py-4 text-white shadow-xl sm:right-6">
              <p className="font-display text-3xl font-bold text-blush-strong">12+</p>
              <p className="mt-0.5 text-xs text-cream/80">Years of artisan baking</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            Our Story
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold leading-tight tracking-tight text-cocoa sm:text-4xl">
            Crafted Slowly, Shared Joyfully
          </h2>
          <p className="mt-5 text-base leading-relaxed text-cocoa-muted">
            What began as a single brass oven and a handwritten family recipe notebook has grown into Sweet Cravings—a neighborhood patisserie dedicated to soft crumbs, balanced sweetness, and timeless floral piping.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cocoa-muted">
            We never use boxed mixes or artificial stabilizers. Every sponge is baked in small batches from European-style cultured butter, free-range eggs, real fruit reductions, and single-origin cocoa, then finished by hand the very morning you celebrate.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-linen py-6">
            <div>
              <p className="font-display text-2xl font-bold text-cocoa">35+</p>
              <p className="mt-1 text-xs text-cocoa-muted">Signature Recipes</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-cocoa">18k+</p>
              <p className="mt-1 text-xs text-cocoa-muted">Cakes Delivered</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-cocoa">100%</p>
              <p className="mt-1 text-xs text-cocoa-muted">Real Buttercream</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full bg-cocoa px-7 py-3 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
            >
              <span>Read Our Full Story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-linen bg-white px-7 py-3 text-sm font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50"
            >
              Request Custom Cake
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
