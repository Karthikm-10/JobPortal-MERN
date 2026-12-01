
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./JobDetails.css";

function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [applying, setApplying] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [hasApplied, setHasApplied] = useState(false);

  const [hasResume, setHasResume] = useState(false);

  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  // Fetch job details
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/jobs/${id}`);
        const jobData = response.job || response.data || response;

        setJob({
          ...jobData,
          id: jobData._id || jobData.id,
        });
        // Check application status for logged-in candidates
        if (isAuthenticated && user?.role === "candidate") {
          try {
            const statusResponse = await api.get(`/applications/${id}/status`);
            setHasApplied(statusResponse.hasApplied);
          } catch (statusError) {
            console.error("Failed to check application status:", statusError);
          }
        }
        // Check whether candidate has uploaded a resume
        try {
          const profileResponse = await api.get("/candidate-profile");
          const profileData = profileResponse.profile || profileResponse;

          setHasResume(Boolean(profileData.resume));
        } catch (profileError) {
          console.error("Failed to check candidate resume:", profileError);
          setHasResume(false);
        }
      } catch (err) {
        setError(err.message || "Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, isAuthenticated, user?.role]);

  // Apply for job
  // Open the application form
  const handleApply = () => {
    setApplicationMessage("");

    if (!isAuthenticated) {
      alert("Please login as a candidate to apply for this job.");
      navigate("/login");
      return;
    }

    if (user?.role !== "candidate") {
      setApplicationMessage("Recruiters cannot apply for jobs.");
      return;
    }

    if (hasApplied) {
      setApplicationMessage("You have already applied for this job.");
      return;
    }

    if (!hasResume) {
      setApplicationMessage(
        "Please upload your resume in My Profile before applying."
      );
      return;
    }

    setShowApplicationForm(true);
  };

  const handleSubmitApplication = async () => {
    try {
      setApplying(true);
      setApplicationMessage("");

      await api.post(`/applications/${id}`, {
        coverLetter: coverLetter,
      });

      setHasApplied(true);
      setShowApplicationForm(false);
      setApplicationMessage("Your application was submitted successfully!");
      setCoverLetter("");
    } catch (err) {
      setApplicationMessage(
        err.message || "Failed to submit application."
      );
    } finally {
      setApplying(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="job-not-found container">
        <h2>Loading job details...</h2>
        <p>Please wait while we fetch the job information.</p>
      </div>
    );
  }

  // Error or job not found
  if (error || !job) {
    return (
      <div className="job-not-found container">
        <h2>Job not found</h2>
        <p>{error || "The job you're looking for may have been removed."}</p>
        <Link to="/jobs" className="back-to-jobs">
          ← Browse Jobs
        </Link>
      </div>
    );
  }

  const companyInitial = (job.company || "C").charAt(0).toUpperCase();
  const responsibilities = job.responsibilities || [];
  const requirements = job.requirements || [];

  return (
    <div className="job-details-page">
      <div className="container">
        <Link to="/jobs" className="job-details-back">
          ← Back to jobs
        </Link>

        {/* Job Header */}
        <section className="job-details-hero">
          <div className="job-details-company-avatar">
            {companyInitial}
          </div>

          <div className="job-details-header-content">
            <span className="job-details-type">{job.type}</span>

            <h1>{job.title}</h1>

            <p className="job-details-company-name">{job.company}</p>

            <div className="job-details-meta">
              <span>📍 {job.location}</span>
              <span>💼 {job.type}</span>

              {job.department && (
                <span>🏢 {job.department}</span>
              )}

              <span>💰 {job.salary || "Not specified"}</span>
            </div>
          </div>

          {user?.role === "candidate" && (
            <button
              className="job-apply-primary"
              onClick={handleApply}
              disabled={applying || hasApplied}
            >
              {applying
                ? "Applying..."
                : hasApplied
                  ? "Application Submitted ✓"
                  : "Apply Now →"}
            </button>
          )}
        </section>

        {/* Application Message */}
        {applicationMessage && (
          <div className="jobs-empty-state">
            <p>{applicationMessage}</p>

            {!hasResume && user?.role === "candidate" && !hasApplied && (
              <Link
                to="/candidate-profile"
                className="back-to-jobs"
              >
                Upload Resume in My Profile →
              </Link>
            )}
          </div>
        )}

        {/* Application Form */}
        {showApplicationForm && !hasApplied && (
          <section className="application-form-card">
            <div className="application-form-header">
              <h2>Apply for this position</h2>
              <p>
                Complete your application for {job.title} at {job.company}.
              </p>
            </div>

            <div className="application-form-group">
              <label htmlFor="coverLetter">Cover Letter</label>

              <textarea
                id="coverLetter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the recruiter why you're a good fit for this role..."
                rows={6}
              />

              <small>
                Briefly introduce yourself and explain why you're interested in this role.
              </small>
            </div>

            <div className="application-form-group">
              <div className="saved-resume-notice">
                📄 Your resume saved in My Profile will be attached
                automatically to this application.
              </div>
              <small>
                You can update your resume anytime from your Candidate Profile.
              </small>
            </div>

            <div className="application-form-actions">
              <button
                type="button"
                className="application-cancel-btn"
                onClick={() => setShowApplicationForm(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="application-submit-btn"
                disabled={applying}
                onClick={handleSubmitApplication}
              >
                {applying ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </section>
        )}

        {/* Main Layout */}
        <div className="job-details-layout">
          <main className="job-details-main">
            <section className="job-details-section">
              <h2>About this role</h2>
              <p className="job-details-description">
                {job.description || "No description provided."}
              </p>
            </section>

            <section className="job-details-section">
              <h2>Responsibilities</h2>

              {responsibilities.length > 0 ? (
                <ul className="job-details-list">
                  {responsibilities.map((item, index) => (
                    <li key={index}>
                      <span className="list-check">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No responsibilities listed.</p>
              )}
            </section>

            <section className="job-details-section">
              <h2>Requirements</h2>

              {requirements.length > 0 ? (
                <ul className="job-details-list">
                  {requirements.map((item, index) => (
                    <li key={index}>
                      <span className="list-check">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No requirements listed.</p>
              )}
            </section>
          </main>

          {/* Sidebar */}
          <aside className="job-details-sidebar">
            <div className="job-summary-card">
              <h3>Job Overview</h3>

              <div className="job-summary-item">
                <span className="summary-icon">💼</span>
                <div>
                  <span className="summary-label">Job Type</span>
                  <strong>{job.type || "Not specified"}</strong>
                </div>
              </div>

              <div className="job-summary-item">
                <span className="summary-icon">📍</span>
                <div>
                  <span className="summary-label">Location</span>
                  <strong>{job.location || "Not specified"}</strong>
                </div>
              </div>

              <div className="job-summary-item">
                <span className="summary-icon">💰</span>
                <div>
                  <span className="summary-label">Salary</span>
                  <strong>{job.salary || "Not specified"}</strong>
                </div>
              </div>

              <div className="job-summary-item">
                <span className="summary-icon">🏢</span>
                <div>
                  <span className="summary-label">Company</span>
                  <strong>{job.company || "Not specified"}</strong>
                </div>
              </div>

              {user?.role === "candidate" && (
                <button
                  className="job-apply-sidebar"
                  onClick={handleApply}
                  disabled={applying || hasApplied}
                >
                  {applying
                    ? "Applying..."
                    : hasApplied
                      ? "Application Submitted ✓"
                      : "Apply for this job"}
                </button>
              )}

              <p className="job-summary-note">
                Start your next career opportunity today.
              </p>
            </div>

            <div className="job-details-help-card">
              {user?.role !== "recruiter" && (
                <div className="your-existing-sidebar-card-class">
                  <h3>Looking for more opportunities?</h3>
                  <p>Explore other jobs that match your skills.</p>

                  <Link to="/jobs" className="explore-jobs-link">
                    Explore Jobs →
                  </Link>  </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default JobDetails;
