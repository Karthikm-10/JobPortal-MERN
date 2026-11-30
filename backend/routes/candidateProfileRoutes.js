const express = require("express");
const router = express.Router();

const {
  getCandidateProfile,
  updateCandidateProfile,
  uploadResume,
  getResume,
} = require("../controllers/candidateProfileController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Get candidate profile
router.get(
  "/",
  protect,
  authorizeRoles("candidate"),
  getCandidateProfile
);

// Update candidate profile
router.put(
  "/",
  protect,
  authorizeRoles("candidate"),
  updateCandidateProfile
);

// Upload candidate resume
router.post(
  "/resume",
  protect,
  authorizeRoles("candidate"),
  upload.single("resume"),
  uploadResume
);

router.get("/resume", protect, authorizeRoles("candidate"), getResume);

module.exports = router;