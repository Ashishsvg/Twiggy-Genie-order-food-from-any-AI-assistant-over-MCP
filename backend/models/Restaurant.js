const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      required: true,
      index: true,
    },

    address: {
      type: String,
      default: "",
    },

    cuisine: [
      {
        type: String,
      },
    ],

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    isOpen: {
      type: Boolean,
      default: true,
    },

    location: {
      latitude: Number,
      longitude: Number,
    },

    deliveryFee: {
      type: Number,
      default: 0,
    },

    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Restaurant", restaurantSchema);
