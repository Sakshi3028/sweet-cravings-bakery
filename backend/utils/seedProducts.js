import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Product from '../models/Product.js'

dotenv.config()

const INITIAL_PRODUCTS = [
  {
    name: 'Chocolate Truffle Cake',
    slug: 'chocolate-truffle-cake',
    description:
      'Decadent layers of moist dark chocolate sponge generously filled and glazed with silky 70% Belgian chocolate ganache, crowned with hand-rolled cocoa truffles.',
    price: 899,
    discountPrice: 799,
    category: 'Chocolate',
    images: ['/images/chocolate-truffle.jpg'],
    stock: 18,
    weight: '500g',
    flavor: 'Belgian Dark Chocolate',
    ingredients: [
      '70% Belgian dark chocolate',
      'Dutch-processed cocoa',
      'Fresh dairy cream',
      'Cultured butter',
      'Organic cane sugar',
      'Refined pastry flour',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.9,
    numReviews: 241,
  },
  {
    name: 'Red Velvet Cake',
    slug: 'red-velvet-cake',
    description:
      'Plush ruby-red cocoa sponge delicately layered with tangy whipped cream cheese frosting rosettes and dusted with fine red velvet crumbs.',
    price: 999,
    discountPrice: 899,
    category: 'Birthday',
    images: ['/images/red-velvet.jpg'],
    stock: 14,
    weight: '500g',
    flavor: 'Classic Red Velvet & Cream Cheese',
    ingredients: [
      'Cream cheese',
      'Buttermilk',
      'Light cocoa powder',
      'Vanilla bean extract',
      'Cultured butter',
      'Fine cake flour',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.8,
    numReviews: 158,
  },
  {
    name: 'Black Forest Cake',
    slug: 'black-forest-cake',
    description:
      'Classic chocolate sponge soaked in subtle cherry syrup, layered with cloud-like whipped cream, juicy dark cherries, and crisp chocolate curls.',
    price: 749,
    discountPrice: null,
    category: 'Chocolate',
    images: ['/images/black-forest.jpg'],
    stock: 20,
    weight: '500g',
    flavor: 'Dark Chocolate & Cherry',
    ingredients: [
      'Dark chocolate sponge',
      'Sweet pitted cherries',
      'Fresh whipping cream',
      'Dark chocolate shavings',
      'Natural cherry reduction',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.7,
    numReviews: 134,
  },
  {
    name: 'Vanilla Birthday Cake',
    slug: 'vanilla-birthday-cake',
    description:
      'Light, tender Madagascar vanilla bean sponge wrapped in airy Swiss meringue buttercream and finished with delicate gold accents and blossoms.',
    price: 649,
    discountPrice: 599,
    category: 'Birthday',
    images: ['/images/vanilla-bean.jpg'],
    stock: 24,
    weight: '500g',
    flavor: 'Madagascar Vanilla Bean',
    ingredients: [
      'Madagascar vanilla beans',
      'Pasture-raised butter',
      'Free-range eggs',
      'Whole milk',
      'Fine pastry flour',
      'Pure cane sugar',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.8,
    numReviews: 132,
  },
  {
    name: 'Strawberry Cake',
    slug: 'strawberry-cake',
    description:
      'Fluffy vanilla sponge layered with house-simmered strawberry compote and smooth pastel-pink rose buttercream, crowned with fresh berries.',
    price: 849,
    discountPrice: null,
    category: 'Birthday',
    images: ['/images/strawberry-rose.jpg'],
    stock: 16,
    weight: '500g',
    flavor: 'Fresh Strawberry & Rose',
    ingredients: [
      'Fresh orchard strawberries',
      'Swiss meringue buttercream',
      'Hint of rosewater',
      'Vanilla sponge',
      'Cultured butter',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.9,
    numReviews: 184,
  },
  {
    name: 'Wedding Designer Cake',
    slug: 'wedding-designer-cake',
    description:
      'Elegant two-tier celebration centerpiece crafted with silky white chocolate buttercream, cascading raspberries, and handcrafted blush floral details.',
    price: 4999,
    discountPrice: 4499,
    category: 'Wedding',
    images: ['/images/raspberry-wedding.jpg'],
    stock: 5,
    weight: '2 kg',
    flavor: 'Raspberry & White Chocolate',
    ingredients: [
      'Belgian white chocolate',
      'Fresh raspberries',
      'Madagascar vanilla sponge',
      'Swiss meringue buttercream',
      'Edible sugar florals',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 5.0,
    numReviews: 97,
  },
  {
    name: 'Anniversary Heart Cake',
    slug: 'anniversary-heart-cake',
    description:
      'Romantic heart-shaped layer cake frosted in velvety pastel-blush cream with piped vintage borders, fresh strawberries, and delicate pearls.',
    price: 1399,
    discountPrice: 1249,
    category: 'Anniversary',
    images: ['/images/anniversary-heart.jpg'],
    stock: 10,
    weight: '1 kg',
    flavor: 'Strawberry Cream & Vanilla',
    ingredients: [
      'Whipped mascarpone cream',
      'Fresh strawberry filling',
      'Vanilla bean sponge',
      'White chocolate glaze',
      'Edible sugar pearls',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.9,
    numReviews: 112,
  },
  {
    name: 'Premium Fondant Cake',
    slug: 'premium-fondant-cake',
    description:
      'Bespoke sculpted designer cake draped in satin-smooth ivory fondant with delicate pastel pink sugar roses, gold trim, and rich pistachio-berry layers.',
    price: 2799,
    discountPrice: null,
    category: 'Designer Cakes',
    images: ['/images/premium-fondant.jpg'],
    stock: 7,
    weight: '1.5 kg',
    flavor: 'Pistachio & Mixed Berry',
    ingredients: [
      'Roasted Sicilian pistachios',
      'Mixed berry compote',
      'Belgian white chocolate ganache',
      'Artisan satin fondant',
      'Edible gold leaf',
    ],
    isFeatured: true,
    isAvailable: true,
    ratings: 4.9,
    numReviews: 89,
  },
]

const seedProducts = async () => {
  await connectDB()

  let inserted = 0
  let skipped = 0

  for (const product of INITIAL_PRODUCTS) {
    // $setOnInsert prevents duplicating records AND never overwrites customized products
    const result = await Product.updateOne(
      { slug: product.slug },
      { $setOnInsert: product },
      { upsert: true },
    )

    if (result.upsertedCount > 0) {
      inserted += 1
    } else {
      skipped += 1
    }
  }

  console.log(`Product seeding complete: ${inserted} inserted, ${skipped} already existed.`)
}

seedProducts()
  .catch((error) => {
    console.error(`Product seeding failed: ${error.message}`)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect()
    }
  })
