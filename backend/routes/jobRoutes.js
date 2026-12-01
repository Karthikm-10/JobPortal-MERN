const express = require("express");
const router = express.Router();

const {
    createJob,
    getJobs,
    getRecruiterJobs,
    getJobById,
} = require("../controllers/jobController");

const {
    protect,
    authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  validateRequest,
  jobValidation,
} = require("../middleware/validationMiddleware");

// Get all active jobs (public)
router.get("/", getJobs);

router.get(
    "/recruiter",
    protect,
    authorizeRoles("recruiter"),
    getRecruiterJobs
);

// Get one job by ID (public)
router.get("/:id", getJobById);

// Create job (recruiter only)
router.post(
  "/",
  protect,
  authorizeRoles("recruiter"),
  jobValidation,
  validateRequest,
  createJob
);
module.exports = router;