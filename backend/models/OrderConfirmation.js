const mongoose = require("mongoose");

const confirmationSchema = new mongoose.Schema(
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
    },

    cartSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    total: {
      type: Number,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    used: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// Automatically delete expired confirmation records
confirmationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("OrderConfirmation", confirmationSchema);
