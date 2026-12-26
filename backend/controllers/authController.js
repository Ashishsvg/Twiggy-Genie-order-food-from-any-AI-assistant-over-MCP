const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// REGISTER
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      address,
      city,
      diet,
      allergens,
      defaultBudget,
    } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      address,
      city,
      diet,
      allergens,
      defaultBudget,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        diet: user.diet,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// EVALUATION TOKEN
const generateEvalToken = async (req, res) => {
  try {
    const { diet, allergens = [], city, budget = 500 } = req.body;

    const validDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (!validDiets.includes(diet)) {
      return res.status(400).json({
        message: "Invalid diet",
      });
    }

    if (
      !city ||
      !Array.isArray(allergens) ||
      typeof budget !== "number" ||
      budget < 0
    ) {
      return res.status(400).json({
        message: "Invalid profile",
      });
    }

    const user = await User.create({
      name: "Evaluation User",
      diet,
      allergens,
      city,
      defaultBudget: budget,
    });

    const token = generateToken(user._id);

    return res.status(201).json({ token });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  generateEvalToken,
};
