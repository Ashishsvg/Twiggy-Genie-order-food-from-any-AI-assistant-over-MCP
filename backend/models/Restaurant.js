const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    sourceId: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      index: true,
    },

    cuisine: {
      type: String,
    },

    description: {
      type: String,
      default: "",
    },

    lat: Number,

    lng: Number,

    rating: {
      type: Number,
      min: 0,
      max: 5,
    },

    open_hours: String,

    is_open: Boolean,

    price_band: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Restaurant", restaurantSchema);
