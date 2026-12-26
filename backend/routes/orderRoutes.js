const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder,
  getMyOrders,
} = require("../controllers/orderController");

router.post("/preview", authMiddleware, previewOrder);
router.post("/", authMiddleware, placeOrder);
router.get("/:id", authMiddleware, trackOrder);
router.post("/:id/cancel", authMiddleware, cancelOrder);
router.get("/", authMiddleware, getMyOrders);

module.exports = router;
