const express = require("express");
const router = express.Router();

const {
  searchRestaurants,
  getMenu,
} = require("../controllers/restaurantController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, searchRestaurants);
router.get("/:id/menu", authMiddleware, getMenu);

module.exports = router;
