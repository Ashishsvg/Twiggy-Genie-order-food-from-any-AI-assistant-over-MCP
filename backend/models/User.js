const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "Test User",
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
    },

    address: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      required: true,
    },

    diet: {
      type: String,
      enum: ["veg", "jain", "eggetarian", "nonveg"],
      required: true,
    },

    allergens: [
      {
        type: String,
      },
    ],

    defaultBudget: {
      type: Number,
      default: 500,
      min: 0,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
