const mongoose = require("mongoose");

const dishSchema = new mongoose.Schema(
  {
    sourceId: {
      type: String,
      required: true,
      unique: true,
    },

    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    veg_type: {
      type: String,
      required: true,
    },

    jain_friendly: {
      type: Boolean,
      default: false,
    },

    spice_level: {
      type: Number,
    },

    allergens: [
      {
        type: String,
      },
    ],

    price: {
      type: Number,
      required: true,
    },

    prep_minutes: {
      type: Number,
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
    },
  },
  { timestamps: true },
);

dishSchema.index({ restaurantId: 1, price: 1 });
dishSchema.index({ veg_type: 1, price: 1 });

module.exports = mongoose.model("Dish", dishSchema);
