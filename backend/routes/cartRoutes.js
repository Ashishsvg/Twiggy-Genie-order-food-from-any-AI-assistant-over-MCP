const express = require("express");
const router = express.Router();

const {
  addToCart,
  viewCart,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/items", authMiddleware, addToCart);
router.get("/", authMiddleware, viewCart);
router.delete("/items/:dishId", authMiddleware, removeCartItem);
router.delete("/", authMiddleware, clearCart);

module.exports = router;
