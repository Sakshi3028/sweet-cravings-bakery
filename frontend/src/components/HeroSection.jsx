import { ArrowRight, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { heroImage } from '../data/bakeryData'

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-cream via-cream-soft to-blush/55">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-blush/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-blush-strong/35 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
        <div className="animate-fade-up lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-blush-strong bg-white/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-rose-dark shadow-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Handcrafted Artisan Patisserie
          </span>

          <h1 className="font-display mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-cocoa sm:text-5xl lg:text-[62px]">
            Make Every Celebration{' '}
            <span className="italic text-rose-dark">Sweeter</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-cocoa-muted sm:text-lg">
            Delicate sponge layers, silky Swiss meringue buttercream, and rich Belgian chocolate—baked fresh daily to turn ordinary moments into unforgettable memories.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-cocoa px-8 py-4 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-cocoa-deep hover:shadow-md"
            >
              <span>Shop Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#featured"
              className="inline-flex items-center gap-2 rounded-full border border-cocoa/20 bg-white/90 px-7 py-4 text-sm font-semibold text-cocoa transition-all duration-200 hover:-translate-y-0.5 hover:border-rose hover:bg-blush/60 hover:text-rose-dark"
            >
              Explore Cakes
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-8 border-t border-linen pt-7">
            <div>
              <p className="font-display text-2xl font-bold text-cocoa">4.9 / 5</p>
              <div className="mt-1 flex items-center gap-1">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-honey text-honey" />
                ))}
                <span className="ml-1 text-xs text-cocoa-muted">2,400+ reviews</span>
              </div>
            </div>
            <div className="h-10 w-px bg-linen" aria-hidden="true" />
            <div>
              <p className="font-display text-2xl font-bold text-cocoa">100%</p>
              <p className="mt-1 text-xs text-cocoa-muted">Scratch-baked every dawn</p>
            </div>
            <div className="hidden h-10 w-px bg-linen sm:block" aria-hidden="true" />
            <div className="hidden sm:block">
              <p className="font-display text-2xl font-bold text-cocoa">Same Day</p>
              <p className="mt-1 text-xs text-cocoa-muted">Chilled local delivery</p>
            </div>
          </div>
        </div>

        <div className="animate-fade-up lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-blush/40 shadow-[var(--shadow-float)]">
              <img
                src={heroImage}
                alt="Two-tier ivory buttercream celebration cake adorned with pastel pink roses and macarons"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="absolute -bottom-5 left-4 rounded-2xl border border-linen bg-white/95 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-sm sm:left-6 sm:px-5 sm:py-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rose">
                Seasonal Favorite
              </p>
              <p className="font-display mt-0.5 text-sm font-semibold text-cocoa sm:text-base">
                Rosewater Berry Two-Tier
              </p>
            </div>

            <div className="absolute -top-4 right-4 rounded-2xl border border-blush-strong/70 bg-blush/95 px-4 py-2.5 text-center shadow-md backdrop-blur-sm sm:right-6">
              <p className="font-display text-lg font-bold leading-none text-cocoa">
                Fresh
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-dark">
                Daily Batch
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
