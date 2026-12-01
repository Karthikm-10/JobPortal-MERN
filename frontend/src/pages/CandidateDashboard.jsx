import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function CandidateDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [candidateProfile, setCandidateProfile] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch candidate applications
        const applicationResponse = await api.get(
          "/applications/candidate"
        );

        setApplications(applicationResponse.applications || []);

        // Fetch real jobs for recommendations
        const jobsResponse = await api.get("/jobs");

        const jobs = Array.isArray(jobsResponse)
          ? jobs
          : jobsResponse.jobs || jobsResponse.data || [];

        setRecommendedJobs(jobs.slice(0, 3));

      }

      catch (err) {
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    api.get("/candidate-profile")
      .then((response) => {
        setCandidateProfile(response.profile || response);
      })
      .catch((error) => {
        console.error("Failed to fetch candidate profile:", error);
      });
  }, []);

  // Dynamic statistics
  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (application) => application.status === "pending"
  ).length;

  const shortlistedApplications = applications.filter(
    (application) => application.status === "shortlisted"
  ).length;

  const savedJobs = 0; // Saved jobs feature will be added later

  // Convert backend status into readable text
  const formatStatus = (status) => {
    if (!status) return "Pending";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Format application date
  const formatDate = (date) => {
    if (!date) return "Recently applied";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };
  const profileFields = [
    user?.name,
    candidateProfile?.phone,
    candidateProfile?.location,
    candidateProfile?.skills?.length > 0,
    candidateProfile?.education,
    candidateProfile?.experience,
    candidateProfile?.resume,
  ];

  const completedFields = profileFields.filter((field) =>
    typeof field === "boolean" ? field : Boolean(field?.toString().trim())
  ).length;

  const profileCompletion = Math.round(
    (completedFields / profileFields.length) * 100
  );
  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">

        {/* Welcome */}
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              CANDIDATE DASHBOARD
            </span>

            <h1>
              Welcome back, {user?.name || "Candidate"} 👋
            </h1>

            <p>
              Track your applications and discover your next opportunity.
            </p>
          </div>

          <Link to="/jobs" className="dashboard-primary-btn">
            Explore Jobs <span>→</span>
          </Link>
        </section>

        {/* Profile completion */}
        <section className="profile-completion-card">
          <div className="profile-completion-info">
            <div className="profile-completion-icon">👤</div>

            <div>
              <h3>Complete your profile</h3>

              <p>
                A complete profile can help recruiters understand
                your skills and experience.
              </p>
            </div>
          </div>

          <div className="profile-progress-area">
            <div className="profile-progress-label">
              <span>Profile completion</span>
              <strong>{profileCompletion}%</strong>
            </div>

            <div className="profile-progress-track">
              <div
                className="profile-progress-fill"
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
          </div>
          <button
            className="profile-completion-btn"
            onClick={() => navigate("/candidate-profile")}
          >
            Complete Profile
          </button>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats-grid">

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">
              Total Applications
            </span>

            <h2>{totalApplications}</h2>

            <span className="dashboard-stat-description">
              Jobs you've applied for
            </span>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">
              Under Review
            </span>

            <h2>{pendingApplications}</h2>

            <span className="dashboard-stat-description">
              Awaiting recruiter response
            </span>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">
              Shortlisted
            </span>

            <h2>{shortlistedApplications}</h2>

            <span className="dashboard-stat-description">
              Applications shortlisted
            </span>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-label">
              Saved Jobs
            </span>

            <h2>{savedJobs}</h2>

            <span className="dashboard-stat-description">
              Jobs saved for later
            </span>
          </div>

        </section>

        {/* Recent Applications */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Recent Applications</h2>
              <p>Track the status of your job applications.</p>
            </div>

            <Link to="/jobs" className="dashboard-section-link">
              Browse Jobs →
            </Link>
          </div>

          {loading ? (
            <p>Loading your applications...</p>
          ) : error ? (
            <p className="dashboard-error">{error}</p>
          ) : applications.length === 0 ? (
            <div className="dashboard-empty-state">
              <h3>No applications yet</h3>

              <p>
                Start exploring jobs and submit your first application.
              </p>

              <Link to="/jobs" className="dashboard-primary-btn">
                Explore Jobs →
              </Link>
            </div>
          ) : (
            <div className="applications-list">
              {applications.slice(0, 5).map((application) => {
                const job = application.job;

                if (!job) return null;

                return (
                  <div
                    className="application-item"
                    key={application._id}
                  >
                    <div className="application-company-avatar">
                      {job.company?.charAt(0).toUpperCase() || "J"}
                    </div>

                    <div className="application-info">
                      <h3>{job.title}</h3>

                      <p>
                        {job.company} · {job.location}
                      </p>

                      <span className="application-date">
                        Applied on {formatDate(application.createdAt)}
                      </span>
                    </div>

                    <div className="application-status-area">
                      <span
                        className={`application-status status-${application.status}`}
                      >
                        {formatStatus(application.status)}
                      </span>

                      <Link
                        to={`/jobs/${job._id}`}
                        className="application-view-btn"
                      >
                        View Job
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recommended Jobs */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Recommended Jobs</h2>
              <p>Explore opportunities you might be interested in.</p>
            </div>

            <Link to="/jobs" className="dashboard-section-link">
              View All Jobs →
            </Link>
          </div>

          {loading ? (
            <p>Loading recommended jobs...</p>
          ) : recommendedJobs.length === 0 ? (
            <div className="dashboard-empty-state">
              <p>No jobs available right now.</p>
            </div>
          ) : (
            <div className="recommended-jobs-grid">
              {recommendedJobs.map((job) => (
                <div className="recommended-job-card" key={job._id}>
                  <div className="recommended-job-top">
                    <div className="recommended-company-avatar">
                      {job.company?.charAt(0).toUpperCase() || "J"}
                    </div>

                    <span className="recommended-job-type">
                      {job.type}
                    </span>
                  </div>

                  <h3>{job.title}</h3>

                  <p className="recommended-job-company">
                    {job.company}
                  </p>

                  <div className="recommended-job-details">
                    <span>📍 {job.location}</span>

                    {job.salary && (
                      <span>💰 {job.salary}</span>
                    )}
                  </div>

                  <Link
                    to={`/jobs/${job._id}`}
                    className="recommended-job-btn"
                  >
                    View Details →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default CandidateDashboard;