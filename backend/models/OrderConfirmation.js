const mongoose = require("mongoose");

const orderConfirmationSchema = new mongoose.Schema(
  {
    confirmationId: {
      type: String,
      required: true,
      unique: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    cartSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    isUsed: {
      type: Boolean,
      default: false,
    },

    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
  },
  { timestamps: true },
);

// Automatic cleanup of expired records.
// Backend must still explicitly check expiresAt.
orderConfirmationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("OrderConfirmation", orderConfirmationSchema);
