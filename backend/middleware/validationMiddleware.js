const { body, param, validationResult } = require("express-validator");
// Handle validation errors
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// Registration validation
const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  body("role")
    .optional()
    .isIn(["candidate", "recruiter"])
    .withMessage("Role must be candidate or recruiter"),
];

// Login validation
const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];

// Forgot password validation
const forgotPasswordValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),
];
const resetPasswordValidation = [
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
];

const jobValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Job title is required"),

  body("company")
    .trim()
    .notEmpty()
    .withMessage("Company name is required"),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required"),

  body("type")
    .trim()
    .notEmpty()
    .withMessage("Job type is required"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Job description is required"),

  body("responsibilities")
    .optional()
    .isArray()
    .withMessage("Responsibilities must be an array"),

  body("requirements")
    .optional()
    .isArray()
    .withMessage("Requirements must be an array"),
];

const applicationValidation = [
  param("jobId")
    .isMongoId()
    .withMessage("Invalid job ID"),

  body("coverLetter")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Cover letter must be text")
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Cover letter cannot exceed 2000 characters"),
];

module.exports = {
  validateRequest,
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  jobValidation,
  applicationValidation,
};