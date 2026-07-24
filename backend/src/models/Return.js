const mongoose = require("mongoose");

const returnItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  reason: { type: String, default: "" },
  restocked: { type: Boolean, default: false },
  _id: false,
});

const returnSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [returnItemSchema], required: true },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Refunded", "Returned"],
      default: "Pending",
    },
    adminNote: { type: String, default: "" },
    refundAmount: { type: Number, default: 0 },
    resolvedAt: { type: Date },
    restocked: { type: Boolean, default: false },
    restockedAt: { type: Date },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Return", returnSchema);
