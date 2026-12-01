const express = require("express");
const router = express.Router();
const { loginLimiter } = require("../middleware/rateLimitMiddleware");
const {
  registerUser,
  loginUser,
} = require("../controllers/authController");
const {
  validateRequest,
  registerValidation,
  loginValidation,
} = require("../middleware/validationMiddleware");

// Register
router.post(
  "/register",
  registerValidation,
  validateRequest,
  registerUser
);
// Login
router.post(
  "/login",
  loginLimiter,
  loginValidation,
  validateRequest,
  loginUser
);
module.exports = router;