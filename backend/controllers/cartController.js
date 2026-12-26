const Cart = require("../models/Cart");
const Dish = require("../models/Dish");
const Restaurant = require("../models/Restaurant");
const User = require("../models/User");

// Helper: Check whether a dish matches user preferences
const validateDishForUser = (dish, user) => {
  // Allergen validation
  const userAllergens = user.allergens || [];

  const hasAllergen = dish.allergens.some((allergen) =>
    userAllergens.includes(allergen),
  );

  if (hasAllergen) {
    return "Dish contains an allergen from your profile";
  }

  // Dietary validation
  switch (user.diet) {
    case "veg":
      if (dish.veg_type !== "veg") {
        return "This dish is not vegetarian";
      }
      break;

    case "jain":
      if (dish.veg_type !== "veg" || !dish.jain_friendly) {
        return "This dish is not Jain-friendly";
      }
      break;

    case "eggetarian":
      if (!["veg", "egg"].includes(dish.veg_type)) {
        return "This dish is not suitable for an eggetarian diet";
      }
      break;

    case "nonveg":
      if (!["veg", "egg", "nonveg"].includes(dish.veg_type)) {
        return "This dish is not suitable for your diet";
      }
      break;

    default:
      return "Invalid dietary preference";
  }

  return null;
};

// POST /api/cart/items
const addToCart = async (req, res) => {
  try {
    const { dishId, quantity = 1 } = req.body;

    if (!dishId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid dishId and positive integer quantity are required",
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const dish = await Dish.findById(dishId);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: "Dish not found",
      });
    }

    const restaurant = await Restaurant.findById(dish.restaurantId);

    if (!restaurant || !restaurant.is_open) {
      return res.status(400).json({
        success: false,
        message: "Restaurant is unavailable or closed",
      });
    }

    // Check dietary and allergen restrictions
    const validationError = validateDishForUser(dish, user);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    let cart = await Cart.findOne({ userId: req.userId });

    if (!cart) {
      cart = new Cart({
        userId: req.userId,
        restaurantId: restaurant._id,
        items: [],
      });
    }

    // Do not mix restaurants in one cart
    if (cart.items.length > 0) {
      if (cart.restaurantId.toString() !== dish.restaurantId.toString()) {
        return res.status(400).json({
          success: false,
          message:
            "Your cart contains items from another restaurant. Clear it first.",
        });
      }
    }

    // If cart is empty, allow a new restaurant
    if (cart.items.length === 0) {
      cart.restaurantId = dish.restaurantId;
    }

    // Add to existing quantity if dish already exists
    const existingItem = cart.items.find(
      (item) => item.dishId.toString() === dish._id.toString(),
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        dishId: dish._id,
        quantity,
      });
    }

    // Calculate total using current database prices
    const allDishIds = cart.items.map((item) => item.dishId);

    const dishes = await Dish.find({
      _id: { $in: allDishIds },
    });

    const dishMap = new Map(dishes.map((item) => [item._id.toString(), item]));

    let total = 0;

    for (const item of cart.items) {
      const currentDish = dishMap.get(item.dishId.toString());

      if (!currentDish) {
        return res.status(400).json({
          success: false,
          message: "A dish in your cart is no longer available",
        });
      }

      total += currentDish.price * item.quantity;
    }

    if (total > user.defaultBudget) {
      return res.status(400).json({
        success: false,
        message: "Adding this dish exceeds your budget",
        total,
        budget: user.defaultBudget,
      });
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Dish added to cart",
      cart,
      total,
    });
  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add dish to cart",
    });
  }
};

// GET /api/cart
const viewCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      userId: req.userId,
    })
      .populate("restaurantId")
      .populate("items.dishId")
      .lean();

    if (!cart || cart.items.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Your cart is empty",
        data: {
          items: [],
          total: 0,
        },
      });
    }

    let total = 0;

    const items = cart.items
      .map((item) => {
        const dish = item.dishId;

        if (!dish) {
          return null;
        }

        const subtotal = dish.price * item.quantity;
        total += subtotal;

        return {
          dishId: dish._id,
          name: dish.name,
          price: dish.price,
          quantity: item.quantity,
          subtotal,
        };
      })
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      data: {
        restaurant: cart.restaurantId,
        items,
        total,
      },
    });
  } catch (error) {
    console.error("View cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch cart",
    });
  }
};

// DELETE /api/cart/items/:dishId
const removeCartItem = async (req, res) => {
  try {
    const { dishId } = req.params;

    const cart = await Cart.findOne({
      userId: req.userId,
    });
    console.log("Requested dishId:", dishId);

    console.log(
      "Cart dish IDs:",
      cart.items.map((item) => ({
        dishId: item.dishId,
        type: typeof item.dishId,
        id: item.dishId?._id?.toString(),
      })),
    );

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const existingItem = cart.items.find(
      (item) => item.dishId.toString() === dishId,
    );

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    cart.items = cart.items.filter((item) => item.dishId.toString() !== dishId);

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE /api/cart
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      userId: req.userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = {
  addToCart,
  viewCart,
  removeCartItem,
  clearCart,
};
