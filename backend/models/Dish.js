const mongoose = require("mongoose");

const dishSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    cuisine: {
      type: String,
      default: "",
    },

    diet: {
      type: String,
      enum: ["veg", "nonveg", "eggetarian"],
      required: true,
    },

    isJainFriendly: {
      type: Boolean,
      default: false,
    },

    spiceLevel: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    allergens: [
      {
        type: String,
      },
    ],

    prepTime: {
      type: Number,
      default: 0,
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

dishSchema.index({ restaurantId: 1, price: 1 });
dishSchema.index({ diet: 1, allergens: 1 });

module.exports = mongoose.model("Dish", dishSchema);
