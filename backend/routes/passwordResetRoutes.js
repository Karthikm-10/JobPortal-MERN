const express = require("express");
const router = express.Router();
const {
  forgotPasswordLimiter,
  resetPasswordLimiter,
} = require("../middleware/rateLimitMiddleware");

const {
  forgotPassword,
  resetPassword,
} = require("../controllers/passwordResetController");

const {
  validateRequest,
  forgotPasswordValidation,
  resetPasswordValidation,
} = require("../middleware/validationMiddleware");

// Request password reset
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPasswordValidation,
  validateRequest,
  forgotPassword
);
// Reset password using token
router.post(
  "/reset-password/:token",
  resetPasswordLimiter,
  resetPasswordValidation,
  validateRequest,
  resetPassword
);
module.exports = router;