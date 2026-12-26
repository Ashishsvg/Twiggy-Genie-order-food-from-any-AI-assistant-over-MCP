const Restaurant = require("../models/Restaurant");
const Dish = require("../models/Dish");
const User = require("../models/User");

// GET /api/restaurants
const searchRestaurants = async (req, res) => {
  try {
    const { city, cuisine, minRating, priceBand, openOnly } = req.query;

    const filter = {};

    if (city) {
      filter.city = { $regex: city, $options: "i" };
    }

    if (cuisine) {
      filter.cuisine = { $regex: cuisine, $options: "i" };
    }

    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }

    if (priceBand) {
      filter.price_band = priceBand;
    }

    if (openOnly === "true") {
      filter.is_open = true;
    }

    const restaurants = await Restaurant.find(filter)
      .sort({ rating: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants,
    });
  } catch (error) {
    console.error("Search restaurants error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to search restaurants",
    });
  }
};

// GET /api/restaurants/:id/menu

const getMenu = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findById(id).lean();

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    if (!restaurant.is_open) {
      return res.status(200).json({
        success: true,
        restaurant,
        count: 0,
        data: [],
        message: "Restaurant is currently closed",
      });
    }

    const user = await User.findById(req.userId).lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const filter = {
      restaurantId: restaurant._id,

      // Exclude dishes containing user's allergens
      allergens: {
        $nin: user.allergens || [],
      },
    };

    // Dietary filtering
    switch (user.diet) {
      case "veg":
        filter.veg_type = "veg";
        break;

      case "jain":
        filter.veg_type = "veg";
        filter.jain_friendly = true;
        break;

      case "eggetarian":
        filter.veg_type = { $in: ["veg", "egg"] };
        break;

      case "nonveg":
        filter.veg_type = { $in: ["veg", "egg", "nonveg"] };
        break;

      default:
        return res.status(400).json({
          success: false,
          message: "Invalid dietary preference",
        });
    }

    const dishes = await Dish.find(filter).sort({ rating: -1 }).lean();

    return res.status(200).json({
      success: true,
      restaurant,
      count: dishes.length,
      data: dishes,
    });
  } catch (error) {
    console.error("Get menu error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch menu",
    });
  }
};

module.exports = {
  searchRestaurants,
  getMenu,
};
