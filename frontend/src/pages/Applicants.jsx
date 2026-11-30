import { useEffect, useState } from "react";
import { api } from "../services/api";
import "./Applicants.css";

const Applicants = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch recruiter applications
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get("/applications/recruiter");

        setApplications(response.applications || []);
      } catch (error) {
        setError(error.message || "Failed to fetch applicants");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // Update applicant status
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      setUpdatingId(applicationId);

      const response = await api.patch(
        `/applications/${applicationId}/status`,
        { status: newStatus }
      );

      // Update the application locally after successful API response
      setApplications((prevApplications) =>
        prevApplications.map((application) =>
          application._id === applicationId
            ? {
              ...application,
              status: response.application.status,
            }
            : application
        )
      );
    } catch (error) {
      alert(error.message || "Failed to update application status");
    } finally {
      setUpdatingId(null);
    }
  };

  // View applicant resume
  const handleViewResume = async (applicationId) => {
    const newTab = window.open("", "_blank");

    try {
      const blob = await api.getFile(
        `/applications/${applicationId}/resume`
      );

      const fileUrl = URL.createObjectURL(blob);

      if (newTab) {
        newTab.location.href = fileUrl;
      } else {
        window.location.href = fileUrl;
      }

      // Release the URL after a delay
      setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (error) {
      if (newTab) newTab.close();
      alert(error.message || "Unable to view resume.");
    }
  };

  // Download applicant resume
  const handleDownloadResume = async (applicationId) => {
    try {
      const blob = await api.getFile(
        `/applications/${applicationId}/resume?mode=download`
      );

      const fileUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = "Applicant-Resume.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
    } catch (error) {
      alert(error.message || "Unable to download resume.");
    }
  };

  // Filter applications
  const filteredApplications =
    filterStatus === "all"
      ? applications
      : applications.filter(
        (application) => application.status === filterStatus
      );

  // Statistics
  const totalApplicants = applications.length;
  const pendingApplicants = applications.filter(
    (application) => application.status === "pending"
  ).length;
  const shortlistedApplicants = applications.filter(
    (application) => application.status === "shortlisted"
  ).length;
  const acceptedApplicants = applications.filter(
    (application) => application.status === "accepted"
  ).length;

  if (loading) {
    return (
      <div className="applicants-page">
        <div className="applicants-loading">
          Loading applicants...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="applicants-page">
        <div className="applicants-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="applicants-page">
      <div className="applicants-header">
        <div>
          <h1>Applicant Management</h1>
          <p>Review candidates and manage your hiring pipeline.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="applicants-stats">
        <div className="applicant-stat-card">
          <span className="stat-label">Total Applicants</span>
          <h2>{totalApplicants}</h2>
        </div>

        <div className="applicant-stat-card">
          <span className="stat-label">Pending Review</span>
          <h2>{pendingApplicants}</h2>
        </div>

        <div className="applicant-stat-card">
          <span className="stat-label">Shortlisted</span>
          <h2>{shortlistedApplicants}</h2>
        </div>

        <div className="applicant-stat-card">
          <span className="stat-label">Accepted</span>
          <h2>{acceptedApplicants}</h2>
        </div>
      </div>

      {/* Filter */}
      <div className="applicants-toolbar">
        <h2>All Applicants</h2>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Applicants</option>
          <option value="pending">Pending</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
          <option value="accepted">Accepted</option>
        </select>
      </div>

      {/* Applicant List */}
      <div className="applicants-list">
        {filteredApplications.length === 0 ? (
          <div className="applicants-empty">
            <h3>No applicants found</h3>
            <p>
              {filterStatus === "all"
                ? "Applicants will appear here when candidates apply to your jobs."
                : `No applicants with ${filterStatus} status.`}
            </p>
          </div>
        ) : (
          filteredApplications.map((application) => (
            <div
              className="applicant-card"
              key={application._id}
            >
              <div className="applicant-card-top">
                <div className="applicant-avatar">
                  {application.candidate?.name
                    ?.charAt(0)
                    .toUpperCase() || "C"}
                </div>

                <div className="applicant-info">
                  <h3>
                    {application.candidate?.name || "Unknown Candidate"}
                  </h3>

                  <p>{application.candidate?.email}</p>

                  <div className="applicant-job-info">
                    <span>
                      Applied for:{" "}
                      <strong>
                        {application.job?.title || "Unknown Job"}
                      </strong>
                    </span>

                    <span>
                      {application.job?.company || ""}
                    </span>
                  </div>

                  <span className="applicant-date">
                    Applied on{" "}
                    {new Date(application.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>

                <div className="applicant-status-section">
                  <span
                    className={`applicant-status status-${application.status}`}
                  >
                    {application.status}
                  </span>

                  <select
                    value={application.status}
                    disabled={updatingId === application._id}
                    onChange={(e) =>
                      handleStatusChange(
                        application._id,
                        e.target.value
                      )
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                    <option value="accepted">Accepted</option>
                  </select>

                  {updatingId === application._id && (
                    <span className="updating-text">
                      Updating...
                    </span>
                  )}
                </div>
              </div>

              {/* Skills */}
              {application.candidate?.skills?.length > 0 && (
                <div className="applicant-skills">
                  <strong>Skills:</strong>

                  <div className="skills-list">
                    {application.candidate.skills.map((skill, index) => (
                      <span key={index} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Cover Letter */}
              {application.coverLetter && (
                <div className="applicant-cover-letter">
                  <strong>Cover Letter</strong>
                  <p>{application.coverLetter}</p>
                </div>
              )}

              {/* Resume */}
              {/* Resume */}
              {application.resume && (
                <div className="applicant-resume">
                  <strong>Resume:</strong>

                  <div className="applicant-resume-actions">
                    <button
                      type="button"
                      onClick={() => handleViewResume(application._id)}
                    >
                      View Resume
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadResume(application._id)}
                    >
                      Download Resume
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Applicants;