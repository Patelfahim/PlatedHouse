const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, unique: true, lowercase: true },
    sku: { type: String, unique: true, sparse: true },
    description: { type: String, required: [true, 'Description is required'] },
    shortDescription: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 }, // original/MRP for showing discount
    images: { type: [String], default: [] },
    material: {
      type: String,
      enum: [
        'Gold Plated',
        'Rose Gold Plated',
        'Silver Plated',
        'Platinum Plated',
        'Kundan',
        'Pearl',
        'Oxidized Silver',
        'Crystal',
        'Other',
      ],
      default: 'Gold Plated',
    },
    collectionTag: { type: String, default: '' }, // e.g. "Premium Collection"
    tags: { type: [String], default: [] }, // New Arrival, Limited, Bespoke, Trending
    sizeOptions: { type: [String], default: [] },
    stock: { type: Number, required: true, default: 0, min: 0 },
    sold: { type: Number, default: 0 },
    weight: { type: String, default: '' },
    careInstructions: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    // Feature 3: Flash Sale
    flashSale: {
      isActive: { type: Boolean, default: false },
      salePrice: { type: Number, default: 0 },
      endsAt: { type: Date },
    },
    // Feature 2: Variants [{color:'Gold', size:'M', stock:5, priceOffset:0}]
    variants: {
      type: [
        {
          label: { type: String, required: true },
          stock: { type: Number, default: 0, min: 0 },
          priceOffset: { type: Number, default: 0 },
          sku: { type: String, default: '' },
        },
      ],
      default: [],
    },
    ratingsAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingsQuantity: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });

productSchema.pre('save', function generateSlug(next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = `${slugify(this.name, { lower: true, strict: true })}-${Math.random()
      .toString(36)
      .substring(2, 7)}`;
  }
  next();
});

productSchema.virtual('inStock').get(function inStock() {
  return this.stock > 0;
});

productSchema.virtual('discountPercent').get(function discountPercent() {
  if (this.compareAtPrice && this.compareAtPrice > this.price) {
    return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
