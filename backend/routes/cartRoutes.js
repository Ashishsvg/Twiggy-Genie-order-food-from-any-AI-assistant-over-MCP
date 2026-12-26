const express = require("express");
const  router = express.Router();

const { addToCart, viewCart } = require("../controllers/cartController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/items", authMiddleware, addToCart);
router.get("/", authMiddleware, viewCart);

module.exports = router;
