import { CakeSlice, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="bg-cocoa-deep text-cream/90">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush/15 text-blush-strong ring-1 ring-blush-strong/30">
                <CakeSlice className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-bold text-white">
                Sweet Cravings
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
              Handcrafted celebration cakes, velvety cheesecakes, and petite confections baked fresh every morning with real butter and seasonal fruit.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="#newsletter"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-cream transition hover:bg-rose hover:text-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="mailto:hello@sweetcravings.bakery"
                aria-label="Email Sweet Cravings"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-cream transition hover:bg-rose hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="tel:+15552345678"
                aria-label="Call Sweet Cravings"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-cream transition hover:bg-rose hover:text-white"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              <li>
                <Link to="/" className="transition hover:text-blush-strong">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="transition hover:text-blush-strong">
                  Shop All Cakes
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Birthday" className="transition hover:text-blush-strong">
                  Birthday
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Chocolate" className="transition hover:text-blush-strong">
                  Chocolate
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Wedding" className="transition hover:text-blush-strong">
                  Wedding
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Anniversary" className="transition hover:text-blush-strong">
                  Anniversary
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Designer%20Cakes" className="transition hover:text-blush-strong">
                  Designer Cakes
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-blush-strong">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-blush-strong">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              <li>
                <Link to="/contact" className="transition hover:text-blush-strong">
                  Custom Cake Orders
                </Link>
              </li>
              <li>
                <Link to="/shop" className="transition hover:text-blush-strong">
                  Chilled Delivery Info
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-blush-strong">
                  Ingredients &amp; Allergens
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-blush-strong">
                  Care &amp; Serving Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit Us */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Visit Our Bakery
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blush-strong" />
                <span>248 Rosewater Lane, Suite B, Maplewood District</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blush-strong" />
                <span>+1 (555) 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blush-strong" />
                <span>hello@sweetcravings.bakery</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blush-strong" />
                <span>Tue – Sun: 8:30 AM – 8:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-cream/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Sweet Cravings Bakery. All rights reserved.</p>
          <p>Baked fresh daily with love, cream, and Belgian chocolate.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
