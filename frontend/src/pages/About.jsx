import { ArrowRight, Award, Heart, Leaf, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { heroImage, storyImage } from '../data/bakeryData'

const VALUES = [
  {
    icon: Leaf,
    title: 'Pure, Honest Ingredients',
    description:
      'Cultured butter, cage-free eggs, Madagascar bourbon vanilla, and real fruit compotes—never shortcuts or artificial essences.',
  },
  {
    icon: Sparkles,
    title: 'Artistry in Every Swirl',
    description:
      'Each cake is hand-frosted and decorated with delicate piping, edible blooms, and tempered Belgian chocolate.',
  },
  {
    icon: Heart,
    title: 'Balanced Sweetness',
    description:
      'Our Swiss meringue buttercream is light, silky, and thoughtfully sweetened so every flavor note shines.',
  },
  {
    icon: Award,
    title: 'Baked to Order',
    description:
      'We bake in small daily batches so your cake arrives tender, fragrant, and ready for the centerpiece table.',
  },
]

function About() {
  return (
    <div className="bg-cream">
      {/* Intro Hero */}
      <section className="border-b border-linen/70 bg-gradient-to-br from-cream via-cream-soft to-blush/55 py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            About Sweet Cravings
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-cocoa sm:text-5xl">
            Baking Memories With Cream, Flour &amp; Heart
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-cocoa-muted">
            Founded over a decade ago with a love for classic patisserie technique and warm hospitality, Sweet Cravings crafts celebration cakes that look breathtaking and taste unmistakably homemade.
          </p>
        </div>
      </section>

      {/* Story Grid */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-[var(--shadow-float)]">
            <img
              src={storyImage}
              alt="Pastry chef smoothing buttercream frosting in our bakery kitchen"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-display text-3xl font-bold text-cocoa sm:text-4xl">
            Our Patisserie Philosophy
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-cocoa-muted sm:text-base">
            Every celebration deserves a cake made with patience. We start before sunrise—sifting fine pastry flour, whisking warm caramel, folding berry compotes, and tempering rich dark chocolate.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cocoa-muted sm:text-base">
            Whether it is a child&rsquo;s first birthday, an intimate garden wedding, or a spontaneous weekend treat, we design each dessert to feel personal, refined, and deeply comforting.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-linen pt-6">
            <div>
              <p className="font-display text-3xl font-bold text-cocoa">2014</p>
              <p className="mt-1 text-xs text-cocoa-muted">Founded</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-cocoa">35+</p>
              <p className="mt-1 text-xs text-cocoa-muted">Cake Recipes</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-cocoa">4.9★</p>
              <p className="mt-1 text-xs text-cocoa-muted">Average Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-blush/35 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
              What Guides Us
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-cocoa sm:text-4xl">
              Crafted With Purpose
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-3xl border border-linen/80 bg-white p-6 shadow-[var(--shadow-soft)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-5 text-lg font-semibold text-cocoa">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-cocoa-muted">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] border border-linen bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-12 md:p-10">
          <div className="md:col-span-7">
            <h2 className="font-display text-3xl font-bold text-cocoa">
              Planning a Milestone Celebration?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-cocoa-muted">
              Explore our ready-to-order signature cakes or reach out to design a custom tiered centerpiece tailored to your event palette and flavors.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa-deep"
              >
                <span>Shop Cakes</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-linen bg-cream px-6 py-3 text-sm font-semibold text-cocoa transition hover:border-rose hover:bg-blush/50"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
          <div className="md:col-span-5">
            <img
              src={heroImage}
              alt="Tiered floral celebration cake"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
