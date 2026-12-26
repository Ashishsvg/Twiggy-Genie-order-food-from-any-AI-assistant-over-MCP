const express = require("express");

const {
  register,
  login,
  generateEvalToken,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/eval/token", generateEvalToken);

module.exports = router;
