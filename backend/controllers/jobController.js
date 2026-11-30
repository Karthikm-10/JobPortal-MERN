const Job = require("../models/Job");
const Application = require("../models/Application");
// Create a new job
const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      department,
      location,
      type,
      salary,
      description,
      responsibilities,
      requirements,
    } = req.body;

    // Validate required fields
    if (
      !title?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        message: "Title, company, location, and description are required.",
      });
    }

    // Validate job type
    const allowedTypes = ["Full-time", "Part-time", "Internship", "Contract"];

    if (type && !allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid job type.",
      });
    }

    // Validate array fields
    if (
      responsibilities &&
      !Array.isArray(responsibilities)
    ) {
      return res.status(400).json({
        message: "Responsibilities must be an array.",
      });
    }

    if (
      requirements &&
      !Array.isArray(requirements)
    ) {
      return res.status(400).json({
        message: "Requirements must be an array.",
      });
    }

    const job = await Job.create({
      title: title.trim(),
      company: company.trim(),
      department,
      location: location.trim(),
      type,
      salary,
      description: description.trim(),
      responsibilities,
      requirements,
      recruiter: req.user.id,
    });

    res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create job",
      error: error.message,
    });
  }
};

// Get all active jobs
// Get all active jobs with search and filters
const getJobs = async (req, res) => {
  try {
    const { search, location, type, department } = req.query;

    // Start with active jobs only
    const filter = {
      status: "active",
    };

    // Search by job title or company
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by location
    if (location) {
      filter.location = {
        $regex: location,
        $options: "i",
      };
    }

    // Filter by job type
    if (type) {
      filter.type = type;
    }

    // Filter by department
    if (department) {
      filter.department = {
        $regex: department,
        $options: "i",
      };
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch jobs",
      error: error.message,
    });
  }
};

// Get a single job by ID
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json({
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch job",
      error: error.message,
    });
  }
};
// Get jobs posted by the logged-in recruiter with applicant counts
const getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id }).sort({
      createdAt: -1,
    });

    const jobsWithApplicants = await Promise.all(
      jobs.map(async (job) => {
        const applicantCount = await Application.countDocuments({
          job: job._id,
        });

        return {
          ...job.toObject(),
          applicants: applicantCount,
        };
      })
    );

    res.status(200).json({
      count: jobsWithApplicants.length,
      jobs: jobsWithApplicants,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recruiter jobs",
      error: error.message,
    });
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  getRecruiterJobs,
};