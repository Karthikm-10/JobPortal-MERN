const express = require("express");
const router = express.Router();
const {
  validateRequest,
  applicationValidation,
} = require("../middleware/validationMiddleware");

const {
  applyForJob,
  checkApplicationStatus,
  getCandidateApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  getApplicantResume,
} = require("../controllers/applicationController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Candidate views their own applications
router.get(
  "/candidate",
  protect,
  authorizeRoles("candidate"),
  getCandidateApplications
);

// Recruiter views applications
router.get(
  "/recruiter",
  protect,
  authorizeRoles("recruiter"),
  getRecruiterApplications
);

router.get(
  "/:applicationId/resume",
  protect,
  authorizeRoles("recruiter"),
  getApplicantResume
);

// Recruiter updates application status
router.patch(
  "/:applicationId/status",
  protect,
  authorizeRoles("recruiter"),
  updateApplicationStatus
);

// Candidate checks whether they have already applied
router.get(
  "/:jobId/status",
  protect,
  authorizeRoles("candidate"),
  checkApplicationStatus
);

// Candidate applies for a job
router.post(
  "/:jobId",
  protect,
  authorizeRoles("candidate"),
  applicationValidation,
  validateRequest,
  applyForJob
);

module.exports = router;