import { Quote, Star } from 'lucide-react'
import { testimonials } from '../data/bakeryData'

function Testimonials() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            Love Notes
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-cocoa sm:text-4xl">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-sm text-cocoa-muted sm:text-base">
            Kind words from the birthdays, weddings, and sweet everyday moments we have had the honor to bake for.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col rounded-3xl border border-linen/80 bg-white p-7 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[...Array(item.rating)].map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-honey text-honey" />
                  ))}
                </div>
                <Quote className="h-7 w-7 text-blush-strong" />
              </div>

              <blockquote className="flex-1 text-sm leading-relaxed text-cocoa">
                &ldquo;{item.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-6 flex items-center gap-3.5 border-t border-linen pt-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush font-display text-sm font-bold text-rose-dark">
                  {item.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-cocoa">{item.name}</p>
                  <p className="text-xs text-cocoa-muted">{item.occasion}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
