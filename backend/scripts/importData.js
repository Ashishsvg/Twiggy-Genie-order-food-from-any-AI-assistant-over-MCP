const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const Restaurant = require("../models/Restaurant");
const Dish = require("../models/Dish");
const readCSV = require("../utils/readCSV");

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const restaurantRows = await readCSV(
      path.join(__dirname, "../data/restaurants.csv"),
    );

    const dishRows = await readCSV(path.join(__dirname, "../data/dishes.csv"));

    // Clear previous imported records.
    // Use only on your development database.
    await Dish.deleteMany({});
    await Restaurant.deleteMany({});

    // 1. Prepare restaurant documents
    const restaurants = restaurantRows.map((row) => ({
      sourceId: row.id,
      name: row.name,
      city: row.city,
      cuisine: row.cuisine,
      description: row.description,
      lat: Number(row.lat),
      lng: Number(row.lng),
      rating: Number(row.rating),
      open_hours: row.open_hours,
      is_open: row.is_open?.toLowerCase() === "true",
      price_band: row.price_band,
    }));

    // 2. Insert restaurants
    const insertedRestaurants = await Restaurant.insertMany(restaurants);

    console.log(`${insertedRestaurants.length} restaurants inserted`);

    // 3. Create source ID -> MongoDB ID mapping
    const restaurantMap = new Map();

    insertedRestaurants.forEach((restaurant) => {
      restaurantMap.set(restaurant.sourceId, restaurant._id);
    });

    // 4. Prepare dish documents
    const dishes = dishRows.map((row) => {
      const restaurantId = restaurantMap.get(row.restaurant_id);

      if (!restaurantId) {
        throw new Error(`Restaurant not found for dish: ${row.id}`);
      }

      return {
        sourceId: row.id,
        restaurantId,
        name: row.name,
        veg_type: row.veg_type,
        jain_friendly: row.jain_friendly?.toLowerCase() === "true",
        spice_level: Number(row.spice_level),
        allergens: row.allergens
          ? row.allergens.split(";").map((item) => item.trim().toLowerCase())
          : [],
        price: Number(row.price),
        prep_minutes: Number(row.prep_minutes),
        rating: Number(row.rating),
      };
    });

    // 5. Insert dishes
    const insertedDishes = await Dish.insertMany(dishes);

    console.log(`${insertedDishes.length} dishes inserted`);

    console.log("Import completed successfully!");
  } catch (error) {
    console.error("Import failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

importData();
