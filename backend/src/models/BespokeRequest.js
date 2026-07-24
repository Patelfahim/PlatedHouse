const mongoose = require('mongoose');

const bespokeSchema = new mongoose.Schema(
  {
    requestNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Guest fields (for non-logged-in submissions)
    guestName: { type: String, default: '' },
    guestEmail: { type: String, default: '' },
    guestPhone: { type: String, default: '' },
    // Piece details
    pieceType: {
      type: String,
      enum: ['Necklace', 'Ring', 'Earrings', 'Bracelet', 'Anklet', 'Maang Tikka', 'Combo Set', 'Other'],
      required: [true, 'Please specify the type of piece.'],
    },
    metal: {
      type: String,
      enum: ['Gold Plated', 'Rose Gold Plated', 'Silver Plated', 'Platinum Plated', 'Kundan', 'Oxidized Silver', 'Not Sure'],
      default: 'Gold Plated',
    },
    gemstones: { type: String, default: '' },      // free text: "emeralds, pearls"
    occasion: { type: String, default: '' },        // wedding, anniversary, etc.
    description: { type: String, required: [true, 'Please describe what you have in mind.'] },
    referenceImages: { type: [String], default: [] }, // uploaded image URLs
    budgetMin: { type: Number, default: 0 },
    budgetMax: { type: Number, default: 0 },
    deliveryDate: { type: Date },                   // requested by date
    quantity: { type: Number, default: 1, min: 1 },
    // Admin response
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Quote Sent', 'Quote Accepted', 'Quote Rejected', 'In Production', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    quote: {
      amount: { type: Number, default: 0 },
      notes: { type: String, default: '' },
      validUntil: { type: Date },
      sentAt: { type: Date },
    },
    adminNotes: { type: String, default: '' },
    linkedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    statusHistory: [
      {
        status: { type: String },
        note: { type: String, default: '' },
        date: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

bespokeSchema.pre('save', async function generateNumber(next) {
  if (!this.requestNumber) {
    const count = await mongoose.model('BespokeRequest').countDocuments();
    this.requestNumber = `BP-${3000 + count + 1}`;
  }
  if (this.isNew) {
    this.statusHistory.push({ status: 'Pending', note: 'Request submitted.' });
  }
  next();
});

module.exports = mongoose.model('BespokeRequest', bespokeSchema);
