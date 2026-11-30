const CandidateProfile = require("../models/CandidateProfile");
const path = require("path");
const fs = require("fs");

// Get candidate profile
const getCandidateProfile = async (req, res) => {
  try {
    let profile = await CandidateProfile.findOne({
      candidate: req.user.id,
    }).populate("candidate", "name email");

    // If profile doesn't exist, create an empty one
    if (!profile) {
      profile = await CandidateProfile.create({
        candidate: req.user.id,
      });

      profile = await CandidateProfile.findById(profile._id).populate(
        "candidate",
        "name email"
      );
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch candidate profile",
      error: error.message,
    });
  }
};

// Update candidate profile
const updateCandidateProfile = async (req, res) => {
  try {
    const { phone, location, skills, education, experience } = req.body;

    // Convert skills string into an array if necessary
    const skillsArray = Array.isArray(skills)
      ? skills
      : skills
      ? skills.split(",").map((skill) => skill.trim()).filter(Boolean)
      : [];

    const profile = await CandidateProfile.findOneAndUpdate(
      { candidate: req.user.id },
      {
        phone,
        location,
        skills: skillsArray,
        education,
        experience,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    ).populate("candidate", "name email");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update candidate profile",
      error: error.message,
    });
  }
};

// Upload candidate resume
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF resume",
      });
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { candidate: req.user.id },
      {
        resume: req.file.filename,
      },
      {
        new: true,
        upsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      resume: profile.resume,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to upload resume",
      error: error.message,
    });
  }
};

const getResume = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({
      candidate: req.user.id,
    });

    if (!profile || !profile.resume) {
      return res.status(404).json({
        message: "No resume found.",
      });
    }

    const resumePath = path.join(
      __dirname,
      "../uploads/resumes",
      profile.resume
    );

    if (!fs.existsSync(resumePath)) {
      return res.status(404).json({
        message: "Resume file not found.",
      });
    }

    const mode = req.query.mode === "download" ? "attachment" : "inline";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${mode}; filename="resume.pdf"`
    );

    res.sendFile(resumePath);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve resume.",
      error: error.message,
    });
  }
};

module.exports = {
  getCandidateProfile,
  updateCandidateProfile,
  uploadResume,
  getResume,
};