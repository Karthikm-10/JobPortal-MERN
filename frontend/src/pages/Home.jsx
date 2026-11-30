import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import JobCard from "../components/JobCard";
import { api } from "../services/api";
import "./Home.css";

function Home() {
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setJobsLoading(true);
        setJobsError("");

        const response = await api.get("/jobs");

        const jobsData = Array.isArray(response)
          ? response
          : Array.isArray(response.jobs)
            ? response.jobs
            : Array.isArray(response.data)
              ? response.data
              : [];

        const normalizedJobs = jobsData.map((job) => ({
          ...job,
          id: job._id || job.id,
        }));

        setJobs(normalizedJobs);
      } catch (error) {
        setJobsError(error.message || "Failed to load jobs.");
      } finally {
        setJobsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const isRecruiter = isAuthenticated && user?.role === "recruiter";
  const isCandidate = !isAuthenticated || user?.role === "candidate";

  const filteredJobs = jobs.filter((job) => {
    const searchTerm = search.toLowerCase();

    return (
      job.title.toLowerCase().includes(searchTerm) ||
      job.company.toLowerCase().includes(searchTerm) ||
      job.location.toLowerCase().includes(searchTerm)
    );
  });

  const featuredJobs = filteredJobs.slice(0, 3);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            {isRecruiter ? (
              <>
                <span className="hero-badge">
                  ✨ Welcome to your recruiting workspace
                </span>

                <h1>
                  Find the right talent.
                  <br />
                  <span>Build your dream team.</span>
                </h1>

                <p className="hero-description">
                  Connect with talented candidates, post opportunities, and
                  manage your recruitment process with JobPortal.
                </p>

                <div className="recruiter-hero-actions">
                  <Link
                    to="/post-job"
                    className="hero-search-button"
                  >
                    Post a Job
                  </Link>

                  <Link
                    to="/recruiter-dashboard"
                    className="browse-jobs-button"
                  >
                    Recruiter Dashboard
                  </Link>
                </div>
              </>
            ) : (
              <>
                <span className="hero-badge">
                  ✨ Your next career opportunity starts here
                </span>

                <h1>
                  Find a job that
                  <br />
                  <span>moves your career forward.</span>
                </h1>

                <p className="hero-description">
                  Discover opportunities from companies that value your talent.
                  Find the right role, build your future, and take the next step.
                </p>

                {/* Search */}
                <form
                  className="hero-search"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <div className="search-input-wrapper">
                    <span className="search-icon">⌕</span>
                    <input
                      type="text"
                      placeholder="Job title, company, or location..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="hero-search-button">
                    Search Jobs
                  </button>
                </form>

                <p className="popular-searches">
                  <span>Popular:</span> React Developer, Software Engineer,
                  Internship
                </p>
              </>
            )}
          </div>

          {/* Hero side card */}
          <div className="hero-visual">
            <div className="hero-illustration-card">
              <div className="illustration-top">
                <span className="illustration-label">
                  {isRecruiter ? "Recruitment Workspace" : "Career Opportunities"}
                </span>
                <span className="illustration-dot">●</span>
              </div>

              <div className="career-icon">
                {isRecruiter ? "👥" : "🚀"}
              </div>

              <h3>
                {isRecruiter
                  ? "Discover exceptional talent"
                  : "Your future is full of possibilities"}
              </h3>

              <p>
                {isRecruiter
                  ? "Post jobs, review applications, and find candidates who match your needs."
                  : "Explore roles that match your skills, interests, and ambitions."}
              </p>

              <div className="career-stats">
                <div>
                  <strong>{isRecruiter ? "Talent" : "6+"}</strong>
                  <span>{isRecruiter ? "Candidates" : "Opportunities"}</span>
                </div>

                <div>
                  <strong>{isRecruiter ? "Hiring" : "4"}</strong>
                  <span>{isRecruiter ? "Made easier" : "Locations"}</span>
                </div>
              </div>

              <div className="floating-job-card">
                <div className="floating-job-icon">
                  {isRecruiter ? "📋" : "💼"}
                </div>
                <div>
                  <strong>
                    {isRecruiter ? "Manage recruitment" : "New opportunities"}
                  </strong>
                  <span>
                    {isRecruiter
                      ? "Your hiring process starts here"
                      : "Find your perfect role"}
                  </span>
                </div>
                <span className="floating-check">✓</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="home-stats">
        <div className="stats-container">
          <div className="stat-item">
            <strong>6+</strong>
            <span>Demo job listings</span>
          </div>

          <div className="stat-item">
            <strong>2</strong>
            <span>User roles</span>
          </div>

          <div className="stat-item">
            <strong>4</strong>
            <span>Locations</span>
          </div>

          <div className="stat-item">
            <strong>MERN</strong>
            <span>Technology stack</span>
          </div>
        </div>
      </section>

      {/* Featured Jobs - Candidates and Visitors Only */}
      {isCandidate && (
        <section className="featured-section">
          <div className="featured-container">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">OPPORTUNITIES</span>
                <h2>Featured Jobs</h2>
                <p>
                  Explore hand-picked opportunities to kickstart your career.
                </p>
              </div>

              <Link to="/jobs" className="view-all-link">
                View all jobs →
              </Link>
            </div>

            {featuredJobs.length > 0 ? (
              <div className="featured-jobs-grid">
                {featuredJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="home-empty-state">
                <h3>No jobs found</h3>
                <p>Try searching for another job title or location.</p>
                <button onClick={() => setSearch("")}>Clear Search</button>
              </div>
            )}

            <div className="featured-bottom">
              <Link to="/jobs" className="browse-jobs-button">
                Browse All Opportunities
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="home-cta-section">
        <div className="home-cta-container">
          <div>
            <span className="cta-eyebrow">
              {isRecruiter ? "READY TO HIRE?" : "READY FOR YOUR NEXT STEP?"}
            </span>

            <h2>
              {isRecruiter
                ? "Your next great hire starts here."
                : "Your dream career starts with one application."}
            </h2>

            <p>
              {isRecruiter
                ? "Post a job and start connecting with candidates."
                : "Create your account and start exploring opportunities today."}
            </p>
          </div>

          {isRecruiter ? (
            <Link to="/post-job" className="cta-button">
              Post a Job →
            </Link>
          ) : (
            <Link to="/register" className="cta-button">
              Get Started →
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;