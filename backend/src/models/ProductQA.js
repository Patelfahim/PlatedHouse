const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    body: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const qaSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    question: { type: String, required: true, trim: true },
    answers: [answerSchema],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

qaSchema.index({ product: 1, isPublished: 1 });

module.exports = mongoose.model('ProductQA', qaSchema);
