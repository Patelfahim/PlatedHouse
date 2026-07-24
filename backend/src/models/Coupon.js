const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
    value: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 0 }, // 0 = no cap
    usageLimit: { type: Number, default: 0 }, // 0 = unlimited
    usedCount: { type: Number, default: 0 },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.methods.isValidForOrder = function isValidForOrder(orderTotal) {
  if (!this.isActive) return { valid: false, reason: 'This coupon is no longer active.' };
  if (this.expiresAt && this.expiresAt < new Date())
    return { valid: false, reason: 'This coupon has expired.' };
  if (this.usageLimit > 0 && this.usedCount >= this.usageLimit)
    return { valid: false, reason: 'This coupon has reached its usage limit.' };
  if (orderTotal < this.minOrderValue)
    return { valid: false, reason: `Minimum order value of $${this.minOrderValue} required.` };
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function calculateDiscount(orderTotal) {
  let discount = this.type === 'percentage' ? (orderTotal * this.value) / 100 : this.value;
  if (this.maxDiscount > 0) discount = Math.min(discount, this.maxDiscount);
  return Math.min(discount, orderTotal);
};

module.exports = mongoose.model('Coupon', couponSchema);
