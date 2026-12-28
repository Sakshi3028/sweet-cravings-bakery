import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../context/StoreContext'

const INITIAL_FORM = {
  name: '',
  email: '',
  occasion: 'Birthday Celebration',
  date: '',
  message: '',
}

function Contact() {
  const { showToast } = useStore()
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please complete your name, email, and message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setSubmitted(true)
    setForm(INITIAL_FORM)
    showToast('Inquiry preview saved — backend submission coming soon!', 'info')
  }

  return (
    <div className="bg-cream pb-20">
      <section className="border-b border-linen/70 bg-gradient-to-br from-cream via-cream-soft to-blush/55 py-14 lg:py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            Get in Touch
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-cocoa sm:text-5xl">
            Let&rsquo;s Bake Something Special
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cocoa-muted sm:text-base">
            Have a question about allergens, same-day delivery, or a bespoke tiered cake? Send us a note and our pastry team will be delighted to help.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Bakery Info */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-linen bg-white p-7 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-2xl font-semibold text-cocoa">
              Visit Our Bakery
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">
              Stop by our pastry counter for daily cake slices, tasting boxes, and warm espresso.
            </p>

            <ul className="mt-6 space-y-5 text-sm">
              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-cocoa">Address</p>
                  <p className="text-cocoa-muted">248 Rosewater Lane, Suite B, Maplewood District</p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-cocoa">Phone</p>
                  <p className="text-cocoa-muted">+1 (555) 234-5678</p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-cocoa">Email</p>
                  <p className="text-cocoa-muted">hello@sweetcravings.bakery</p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush text-rose-dark">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-cocoa">Opening Hours</p>
                  <p className="text-cocoa-muted">Tuesday – Sunday: 8:30 AM – 8:00 PM</p>
                  <p className="text-xs text-cocoa-muted/80">Closed Mondays for recipe testing</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-blush-strong/70 bg-blush/55 p-6">
            <h3 className="font-display text-lg font-semibold text-cocoa">
              Custom Order Notice
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-cocoa-muted">
              For custom wedding and multi-tier cakes, we recommend inquiring at least 10–14 days in advance so we can reserve your celebration date.
            </p>
          </div>
        </aside>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-linen bg-white p-7 shadow-[var(--shadow-soft)] sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-cocoa">
              Send Us a Message
            </h2>
            <p className="mt-1.5 text-sm text-cocoa-muted">
              Tell us about your event and preferred flavors.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-2xl border border-blush-strong bg-blush/40 p-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-rose-dark" />
                <h3 className="font-display mt-3 text-xl font-semibold text-cocoa">
                  Thank you for reaching out!
                </h3>
                <p className="mt-2 text-sm text-cocoa-muted">
                  Your message looks great. Form delivery will connect to the Sweet Cravings backend once API endpoints are configured.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-cocoa-deep"
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-cocoa">
                      Full Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Clara Bennett"
                      className="w-full rounded-2xl border border-linen bg-cream/60 px-4 py-3 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:border-rose focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-cocoa">
                      Email Address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="clara@example.com"
                      className="w-full rounded-2xl border border-linen bg-cream/60 px-4 py-3 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:border-rose focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="occasion" className="mb-1.5 block text-xs font-semibold text-cocoa">
                      Occasion
                    </label>
                    <select
                      id="occasion"
                      name="occasion"
                      value={form.occasion}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-linen bg-cream/60 px-4 py-3 text-sm text-cocoa outline-none transition focus:border-rose focus:bg-white"
                    >
                      <option>Birthday Celebration</option>
                      <option>Wedding &amp; Engagement</option>
                      <option>Anniversary</option>
                      <option>Corporate Event</option>
                      <option>General Question</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="date" className="mb-1.5 block text-xs font-semibold text-cocoa">
                      Event Date (Optional)
                    </label>
                    <input
                      id="date"
                      name="date"
                      type="date"
                      value={form.date}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-linen bg-cream/60 px-4 py-3 text-sm text-cocoa outline-none transition focus:border-rose focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="mb-1.5 block text-xs font-semibold text-cocoa">
                    Message &amp; Cake Details
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Share your guest count, favorite flavors, color theme, or any dietary notes..."
                    className="w-full resize-none rounded-2xl border border-linen bg-cream/60 px-4 py-3 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted/60 focus:border-rose focus:bg-white"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-dark">{error}</p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-cocoa px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cocoa-deep"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
