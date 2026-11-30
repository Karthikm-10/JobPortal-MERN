import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function RecruiterDashboard() {
  const { user } = useAuth();

  const [postedJobs, setPostedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch jobs belonging to the logged-in recruiter
        const jobsResponse = await api.get("/jobs/recruiter");

        const jobs = Array.isArray(jobsResponse)
          ? jobsResponse
          : jobsResponse.jobs || jobsResponse.data || [];

        setPostedJobs(jobs);

        // Fetch applications received by this recruiter
        const applicationsResponse = await api.get(
          "/applications/recruiter"
        );

        const applicationList = Array.isArray(applicationsResponse)
          ? applicationsResponse
          : applicationsResponse.applications ||
          applicationsResponse.data ||
          [];

        setApplications(applicationList);
      } catch (err) {
        console.error("Recruiter dashboard error:", err);
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Dashboard statistics
  const totalJobs = postedJobs.length;

  const activeJobs = postedJobs.filter(
    (job) => job.status !== "Paused" && job.status !== "Inactive"
  ).length;

  const totalApplicants = applications.length;

  const shortlistedApplicants = applications.filter(
    (application) => application.status === "shortlisted"
  ).length;

  // Company information based on recruiter jobs
  const companyName = postedJobs[0]?.company || "Your Company";

  const recentApplicants = applications.slice(0, 3);

  const formatDate = (date) => {
    if (!date) return "Applied recently";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getCandidateName = (candidate) => {
    if (!candidate) return "Candidate";

    return candidate.name || candidate.fullName || "Candidate";
  };

  const getInitials = (name) => {
    if (!name) return "C";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">

        {/* Welcome */}
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              RECRUITER DASHBOARD
            </span>

            <h1>
              Welcome back, {user?.name || "Recruiter"} 👋
            </h1>

            <p>
              Manage your job listings and find the right talent.
            </p>
          </div>

          <Link to="/post-job" className="dashboard-primary-btn">
            + Post a Job
          </Link>
        </section>

        {/* Company Profile */}
        <section className="recruiter-company-card">
          <div className="recruiter-company-info">
            <div className="recruiter-company-avatar">
              {companyName.charAt(0).toUpperCase()}
            </div>

            <div>
              <span className="recruiter-company-label">
                YOUR COMPANY
              </span>

              <h2>{companyName}</h2>

              <p>
                {postedJobs[0]?.department || "Technology"} ·{" "}
                {postedJobs[0]?.location || "Location not specified"}
              </p>
            </div>
          </div>

          <button
            className="recruiter-edit-company-btn"
            onClick={() =>
              alert("Company profile editing will be added later.")
            }
          >
            Edit Company Profile
          </button>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats-grid">
          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon blue">💼</span>
              <span className="dashboard-stat-label">Total Jobs</span>
            </div>

            <h2>{loading ? "—" : totalJobs}</h2>

            <p>Jobs created by your account</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon green">✓</span>
              <span className="dashboard-stat-label">Active Jobs</span>
            </div>

            <h2>{loading ? "—" : activeJobs}</h2>

            <p>Currently accepting applications</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon orange">👥</span>
              <span className="dashboard-stat-label">Total Applicants</span>
            </div>

            <h2>{loading ? "—" : totalApplicants}</h2>

            <p>Applicants across your jobs</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon purple">⭐</span>
              <span className="dashboard-stat-label">Shortlisted</span>
            </div>

            <h2>{loading ? "—" : shortlistedApplicants}</h2>

            <p>Candidates shortlisted</p>
          </div>
        </section>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* Posted Jobs */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Your Job Listings</h2>
              <p>
                Manage and track the jobs posted by your company.
              </p>
            </div>

            <Link to="/post-job" className="dashboard-text-btn">
              + Create new job
            </Link>
          </div>

          {loading ? (
            <p>Loading your job listings...</p>
          ) : postedJobs.length === 0 ? (
            <div className="dashboard-empty-state">
              <h3>You haven't posted any jobs yet</h3>

              <p>
                Create your first job listing to start receiving applications.
              </p>

              <Link to="/post-job" className="dashboard-primary-btn">
                Post Your First Job →
              </Link>
            </div>
          ) : (
            <div className="applications-table-wrapper">
              <table className="applications-table recruiter-jobs-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Department</th>
                    <th>Applicants</th>
                    <th>Job Type</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {postedJobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <strong className="recruiter-job-title">
                          {job.title}
                        </strong>
                      </td>

                      <td>{job.department || "—"}</td>

                      <td>
                        <span className="recruiter-applicant-count">
                          👥 {job.applicants ?? 0}
                        </span>
                      </td>

                      <td>{job.type || "—"}</td>

                      <td>
                        <span
                          className={`recruiter-job-status ${(job.status || "Active").toLowerCase()
                            }`}
                        >
                          {job.status || "Active"}
                        </span>
                      </td>

                      <td>
                        <Link
                          to={`/jobs/${job._id}`}
                          className="application-action"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Applicants */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Recent Applicants</h2>
              <p>
                Stay up to date with candidates applying to your jobs.
              </p>
            </div>

            <div className="recruiter-applicant-actions">
              <Link to="/applicants" className="dashboard-text-btn">
                Manage Applicants →
              </Link>

              <Link to="/recruiter-dashboard" className="dashboard-text-btn">
                Refresh Dashboard
              </Link>
            </div>
          </div>

          {loading ? (
            <p>Loading recent applicants...</p>
          ) : recentApplicants.length === 0 ? (
            <div className="dashboard-empty-state">
              <h3>No applicants yet</h3>

              <p>
                Applicants will appear here when candidates apply to your jobs.
              </p>
            </div>
          ) : (
            <div className="recruiter-applicants-grid">
              {recentApplicants.map((application) => {
                const candidate = application.candidate;
                const candidateName = getCandidateName(candidate);
                const job = application.job;

                return (
                  <div
                    className="recruiter-applicant-card"
                    key={application._id}
                  >
                    <div className="recruiter-applicant-avatar">
                      {getInitials(candidateName)}
                    </div>

                    <div className="recruiter-applicant-info">
                      <h3>{candidateName}</h3>

                      <p>{job?.title || "Job Application"}</p>

                      <span>
                        Applied {formatDate(application.createdAt)}
                      </span>
                    </div>

                    <span className="applicant-new-badge">
                      {application.status
                        ? application.status.charAt(0).toUpperCase() +
                        application.status.slice(1)
                        : "Pending"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default RecruiterDashboard;