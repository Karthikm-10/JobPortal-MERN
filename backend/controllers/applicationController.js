const Application = require("../models/Application");
const CandidateProfile = require("../models/CandidateProfile");
const Job = require("../models/Job");
const path = require("path");
const fs = require("fs");

// Apply for a job
const applyForJob = async (req, res) => {
  try {
    const { coverLetter } = req.body;
    const jobId = req.params.jobId;
    const candidateId = req.user.id;

    // Validate Job ID format
    if (!/^[0-9a-fA-F]{24}$/.test(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    // Validate cover letter
    if (coverLetter !== undefined && typeof coverLetter !== "string") {
      return res.status(400).json({
        message: "Cover letter must be a string.",
      });
    }

    if (coverLetter && coverLetter.length > 5000) {
      return res.status(400).json({
        message: "Cover letter cannot exceed 5000 characters.",
      });
    }

    // Check if job exists and is active
    const job = await Job.findOne({
      _id: jobId,
      status: "active",
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found or no longer active.",
      });
    }

    // Check for an existing application
    const existingApplication = await Application.findOne({
      job: jobId,
      candidate: candidateId,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job.",
      });
    }

    // Get candidate's saved profile and resume
    const candidateProfile = await CandidateProfile.findOne({
      candidate: candidateId,
    });

    const savedResume = candidateProfile?.resume || "";

    // Resume is required to apply
    if (!savedResume) {
      return res.status(400).json({
        message: "Please upload your resume before applying.",
      });
    }

    // Create application
    const application = await Application.create({
      job: jobId,
      candidate: candidateId,
      coverLetter: coverLetter?.trim() || "",
      resume: savedResume,
    });

    res.status(201).json({
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    // MongoDB unique-index duplicate error
    if (error.code === 11000) {
      return res.status(400).json({
        message: "You have already applied for this job.",
      });
    }

    res.status(500).json({
      message: "Failed to submit application.",
      error: error.message,
    });
  }
};
// Check whether the candidate has already applied for a job
const checkApplicationStatus = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const candidateId = req.user.id;

    const application = await Application.findOne({
      job: jobId,
      candidate: candidateId,
    });

    res.status(200).json({
      hasApplied: Boolean(application),
      application: application || null,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to check application status",
      error: error.message,
    });
  }
};

// Get applications submitted by the logged-in candidate
const getCandidateApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user.id,
    })
      .populate("job", "title company location salary type department")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch candidate applications",
      error: error.message,
    });
  }
};
// Get applications for jobs posted by the recruiter
const getRecruiterApplications = async (req, res) => {
  try {
    // Find jobs posted by the logged-in recruiter
    const recruiterJobs = await Job.find({
      recruiter: req.user.id,
    });

    const jobIds = recruiterJobs.map((job) => job._id);

    // Find applications submitted for those jobs
    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate("candidate", "name email skills")
      .populate("job", "title company location")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recruiter applications",
      error: error.message,
    });
  }
};

// Update application status (Recruiter only)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const applicationId = req.params.applicationId;

    const allowedStatuses = [
      "pending",
      "shortlisted",
      "rejected",
      "accepted",
    ];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    // Find application and populate its job
    const application = await Application.findById(applicationId).populate(
      "job"
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // Ensure this recruiter owns the job
    if (application.job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to update this application",
      });
    }

    // Update status
    application.status = status;
    await application.save();

    res.status(200).json({
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update application status",
      error: error.message,
    });
  }
};

const getApplicantResume = async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId)
      .populate("job");

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    // Only the recruiter who owns this job can access this resume.
    if (
      application.job.recruiter.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({
        message: "You are not authorized to access this resume.",
      });
    }

    if (!application.resume) {
      return res.status(404).json({
        message: "No resume attached to this application.",
      });
    }

    const resumePath = path.join(
      __dirname,
      "../uploads/resumes",
      application.resume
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
      `${mode}; filename="applicant-resume.pdf"`
    );

    res.sendFile(resumePath);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve applicant resume.",
      error: error.message,
    });
  }
};

module.exports = {
  applyForJob,
  checkApplicationStatus,
  getCandidateApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  getApplicantResume,
};