import { Link } from "react-router-dom";
import "./JobCard.css";

function JobCard({ job }) {
  const companyInitial = job.company.charAt(0).toUpperCase();

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="company-avatar">
          {companyInitial}
        </div>

        <div className="job-card-badges">
          <span className="job-type-badge">{job.type}</span>

          {job.department && (
            <span className="job-department-badge">
              {job.department}
            </span>
          )}
        </div>
      </div>

      <div className="job-card-content">
        <h3 className="job-card-title">{job.title}</h3>

        <p className="job-card-company">{job.company}</p>

        <div className="job-card-meta">
          <span>📍 {job.location}</span>
          <span>💰 {job.salary}</span>
        </div>

        <p className="job-card-description">
          {job.description.length > 120
            ? `${job.description.substring(0, 120)}...`
            : job.description}
        </p>
      </div>

      <div className="job-card-footer">
        <span className="job-card-tag">Career Opportunity</span>

        <Link to={`/jobs/${job.id}`} className="job-details-link">
          View Details <span>→</span>
        </Link>
      </div>
    </article>
  );
}

export default JobCard;