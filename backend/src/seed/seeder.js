require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Return = require('../models/Return');
const ProductQA = require('../models/ProductQA');
const BespokeRequest = require('../models/BespokeRequest');

const categories = [
  {
    name: 'Necklaces',
    description: 'Statement pieces that define elegance.',
    tagline: 'Timeless centerpieces for every occasion.',
    badge: 'Trending',
    isFeatured: true,
    order: 1,
  },
  {
    name: 'Rings',
    description: 'Symbolic statements of grace and style.',
    tagline: 'Crafted for every finger, every story.',
    isFeatured: true,
    order: 2,
  },
  {
    name: 'Earrings',
    description: 'Dazzling accents to frame your natural beauty.',
    tagline: 'From subtle studs to statement chandeliers.',
    isFeatured: true,
    order: 3,
  },
  {
    name: 'Bracelets',
    description: 'Delicate wrist wear with maximal shine.',
    tagline: 'Layer-ready bangles and chains.',
    order: 4,
  },
  {
    name: 'Combo Sets',
    description: 'Complete curated looks, ready to gift.',
    tagline: 'Perfectly paired elegance.',
    badge: 'Bespoke',
    order: 5,
  },
];

const productSeeds = [
  {
    name: 'Ethereal Drop Necklace',
    category: 'Necklaces',
    price: 285,
    compareAtPrice: 340,
    material: 'Gold Plated',
    tags: ['New Arrival'],
    collectionTag: 'Premium Collection',
    stock: 18,
    isFeatured: true,
  },
  {
    name: 'Liquid Silver Strand',
    category: 'Necklaces',
    price: 195,
    material: 'Silver Plated',
    tags: [],
    stock: 24,
    isFeatured: true,
  },
  {
    name: 'Gilded Filigree Choker',
    category: 'Necklaces',
    price: 450,
    material: 'Gold Plated',
    tags: ['Bespoke'],
    collectionTag: 'Bespoke',
    stock: 6,
    isFeatured: true,
  },
  {
    name: 'Celestial Charm Chain',
    category: 'Necklaces',
    price: 120,
    material: 'Rose Gold Plated',
    tags: [],
    stock: 30,
  },
  {
    name: 'Emerald Lumiere Piece',
    category: 'Necklaces',
    price: 340,
    material: 'Kundan',
    tags: ['Limited'],
    stock: 8,
  },
  {
    name: 'Cascading Aurora Chain',
    category: 'Necklaces',
    price: 210,
    material: 'Gold Plated',
    tags: [],
    stock: 20,
  },
  {
    name: 'Opal Radiance Lariat',
    category: 'Necklaces',
    price: 275,
    material: 'Silver Plated',
    tags: [],
    stock: 14,
  },
  {
    name: 'Prism Link Statement',
    category: 'Necklaces',
    price: 390,
    material: 'Gold Plated',
    tags: ['Limited'],
    stock: 5,
  },
  {
    name: 'Liquid Gold Necklace',
    category: 'Necklaces',
    price: 249,
    flashSale: {
      isActive: true,
      salePrice: 179,
      endsAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from seed
    },
    material: 'Gold Plated',
    tags: ['Premium Collection'],
    collectionTag: 'Premium Collection',
    description:
      'Embodying the grace of flowing water, this Liquid Gold Necklace features a fluid, sculptural design that drapes elegantly along the collarbone. Hand-finished with a high-polish gold plating, it captures and reflects light from every angle, making it the ultimate versatile statement piece for both day and evening wear.',
    stock: 16,
    isFeatured: true,
  },
  {
    name: 'Sunburst Cocktail Ring',
    category: 'Rings',
    price: 95,
    variants: [
      { label: 'Size 5', stock: 5, priceOffset: 0 },
      { label: 'Size 6', stock: 8, priceOffset: 0 },
      { label: 'Size 7', stock: 6, priceOffset: 0 },
      { label: 'Size 8', stock: 3, priceOffset: 5 },
    ],
    material: 'Gold Plated',
    tags: ['New Arrival'],
    stock: 22,
    isFeatured: true,
  },
  {
    name: 'Emerald Halo Ring',
    category: 'Rings',
    price: 135,
    material: 'Kundan',
    tags: [],
    stock: 12,
  },
  {
    name: 'Minimalist Stack Band',
    category: 'Rings',
    price: 45,
    material: 'Silver Plated',
    sizeOptions: ['5', '6', '7', '8', '9'],
    tags: [],
    stock: 40,
  },
  {
    name: 'Vintage Filigree Ring',
    category: 'Rings',
    price: 110,
    material: 'Rose Gold Plated',
    tags: ['Bespoke'],
    stock: 9,
  },
  {
    name: 'Celestial Pearl Drop Earrings',
    category: 'Earrings',
    price: 75,
    material: 'Pearl',
    tags: ['New Arrival'],
    stock: 28,
    isFeatured: true,
  },
  {
    name: 'Chandelier Filigree Earrings',
    category: 'Earrings',
    price: 160,
    material: 'Gold Plated',
    tags: ['Limited'],
    stock: 7,
  },
  {
    name: 'Crystal Stud Set',
    category: 'Earrings',
    price: 38,
    material: 'Crystal',
    tags: [],
    stock: 50,
  },
  {
    name: 'Luna Drop Earrings',
    category: 'Earrings',
    price: 88,
    material: 'Silver Plated',
    tags: [],
    stock: 19,
  },
  {
    name: 'Aura Gold Choker Bangle',
    category: 'Bracelets',
    price: 130,
    material: 'Gold Plated',
    tags: ['Trending'],
    stock: 24,
    isFeatured: true,
  },
  {
    name: 'Layered Chain Bracelet',
    category: 'Bracelets',
    price: 65,
    material: 'Rose Gold Plated',
    tags: [],
    stock: 33,
  },
  {
    name: 'Oxidized Charm Bangle',
    category: 'Bracelets',
    price: 58,
    material: 'Oxidized Silver',
    tags: [],
    stock: 21,
  },
  {
    name: 'Bridal Radiance Combo Set',
    category: 'Combo Sets',
    price: 620,
    compareAtPrice: 720,
    material: 'Kundan',
    tags: ['Bespoke'],
    collectionTag: 'Bespoke',
    description:
      'A complete bridal jewellery set including a heavy statement necklace, matching drop earrings, and a delicate maang tikka. Finished in rich gold plating with hand-set Kundan stonework for an unforgettable occasion look.',
    stock: 4,
    isFeatured: true,
  },
  {
    name: 'Everyday Glow Combo Set',
    category: 'Combo Sets',
    price: 145,
    material: 'Gold Plated',
    tags: ['New Arrival'],
    stock: 17,
  },
];

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80';

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({ role: 'admin' }),
    Category.deleteMany(),
    Product.deleteMany(),
    Coupon.deleteMany(),
    Return.deleteMany(),
    ProductQA.deleteMany(),
    BespokeRequest.deleteMany(),
  ]);

  console.log('Seeding admin user...');
  await User.create({
    name: process.env.ADMIN_NAME || 'Plated House Admin',
    email: process.env.ADMIN_EMAIL || 'admin@platedhouse.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
  });

  console.log('Seeding categories...');
  const createdCategories = await Category.insertMany(categories);
  const categoryMap = {};
  createdCategories.forEach((c) => {
    categoryMap[c.name] = c._id;
  });

  console.log('Seeding products...');
  const productsToInsert = productSeeds.map((p) => ({
    name: p.name,
    description:
      p.description ||
      `The ${p.name} is a meticulously crafted piece from our ${p.category} collection, finished in ${p.material} for a luminous, long-lasting shine. Designed to feel as luxurious as it looks, indistinguishable from fine jewellery.`,
    shortDescription: `${p.material} ${p.category.slice(0, -1)} from the Plated House collection.`,
    category: categoryMap[p.category],
    price: p.price,
    compareAtPrice: p.compareAtPrice || 0,
    images: [PLACEHOLDER_IMG, PLACEHOLDER_IMG, PLACEHOLDER_IMG],
    material: p.material,
    collectionTag: p.collectionTag || '',
    tags: p.tags || [],
    sizeOptions: p.sizeOptions || [],
    stock: p.stock,
    weight: '15g (approx.)',
    careInstructions: 'Avoid contact with water and perfume. Store in a dry, airtight pouch.',
    isFeatured: !!p.isFeatured,
    flashSale: p.flashSale || { isActive: false, salePrice: 0, endsAt: null },
    variants: p.variants || [],
  }));
  await Product.insertMany(productsToInsert);

  console.log('Seeding coupons...');
  await Coupon.insertMany([
    {
      code: 'WELCOME10',
      description: '10% off your first order',
      type: 'percentage',
      value: 10,
      minOrderValue: 50,
      maxDiscount: 50,
      isActive: true,
    },
    {
      code: 'SHINE25',
      description: '$25 off orders over $200',
      type: 'fixed',
      value: 25,
      minOrderValue: 200,
      isActive: true,
    },
  ]);

  console.log('\n✅ Seed complete!');
  console.log(`   Admin login -> email: ${process.env.ADMIN_EMAIL || 'admin@platedhouse.com'} | password: ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);
  console.log(`   Categories: ${createdCategories.length} | Products: ${productsToInsert.length}\n`);

  mongoose.connection.close();
  process.exit(0);
};

const destroyData = async () => {
  await connectDB();
  console.log('Destroying all data...');
  await Promise.all([
    User.deleteMany(), Category.deleteMany(), Product.deleteMany(), Coupon.deleteMany(),
    Return.deleteMany(), ProductQA.deleteMany(), BespokeRequest.deleteMany(),
  ]);
  console.log('Data destroyed.');
  mongoose.connection.close();
  process.exit(0);
};

if (process.argv.includes('--destroy')) {
  destroyData();
} else {
  seedData().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
