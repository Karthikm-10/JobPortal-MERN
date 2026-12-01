
import { useState, useEffect } from "react";
import JobCard from "../components/JobCard";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Jobs.css";

function Jobs() {
  const { isAuthenticated, user } = useAuth();

  const isRecruiter =
    isAuthenticated && user?.role === "recruiter";
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("All");
  const [location, setLocation] = useState("All");

  // Fetch jobs from backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/jobs");

        // Handle different possible backend response formats
        const jobsData = Array.isArray(response)
          ? response
          : response.jobs || response.data || [];

        // Convert MongoDB _id to id for frontend components
        const formattedJobs = jobsData.map((job) => ({
          ...job,
          id: job._id || job.id,
        }));

        setJobs(formattedJobs);
      } catch (err) {
        setError(err.message || "Failed to load jobs.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const locations = [
  ...new Set(
    jobs
      .filter((job) => job.location)
      .map((job) =>
        job.location
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase())
      )
  ),
];

  const filteredJobs = jobs.filter((job) => {
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      (job.title || "").toLowerCase().includes(searchTerm) ||
      (job.company || "").toLowerCase().includes(searchTerm) ||
      (job.location || "").toLowerCase().includes(searchTerm);

    const matchesType = jobType === "All" || job.type === jobType;

    const matchesLocation =
      location === "All" || job.location === location;

    return matchesSearch && matchesType && matchesLocation;
  });

  const clearFilters = () => {
    setSearch("");
    setJobType("All");
    setLocation("All");
  };

  return (
    <div className="jobs-page">
      {/* Page Header */}
      <section className="jobs-hero">
        <div className="jobs-hero-container">
          <span className="jobs-eyebrow">
            {isRecruiter
              ? "JOB LISTINGS"
              : "CAREER OPPORTUNITIES"}
          </span>

          <h1>
            {isRecruiter ? (
              <>
                Explore <span>job listings</span>
              </>
            ) : (
              <>
                Find your next <span>opportunity</span>
              </>
            )}
          </h1>

          <p>
            {isRecruiter
              ? "Explore available job listings and review opportunities across different roles and locations."
              : "Explore exciting opportunities and find the role that matches your skills, experience, and career goals."}
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="jobs-main-section">
        <div className="jobs-container">
          <div className="jobs-filter-panel">
            <div className="jobs-search-box">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search job title, company, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="jobs-filter-controls">
              <div className="filter-group">
                <label>Job Type</label>

                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Location</label>

                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === "All" ? "All Locations" : loc}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="clear-filters-button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="jobs-empty-state">
              <h3>Loading jobs...</h3>
              <p>Please wait while we fetch the latest opportunities.</p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="jobs-empty-state">
              <h3>Unable to load jobs</h3>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          )}

          {/* Results Heading */}
          {!loading && !error && (
            <>
              <div className="jobs-results-heading">
                <div>
                  <h2>Available Jobs</h2>
                  <p>
                    Showing <strong>{filteredJobs.length}</strong> of{" "}
                    <strong>{jobs.length}</strong> opportunities
                  </p>
                </div>

                <span className="jobs-results-badge">
                  {filteredJobs.length} jobs found
                </span>
              </div>

              {/* Job Listings */}
              {filteredJobs.length > 0 ? (
                <div className="jobs-list-grid">
                  {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="jobs-empty-state">
                  <div className="empty-state-icon">🔎</div>
                  <h3>No jobs found</h3>
                  <p>
                    We couldn't find any jobs matching your search.
                    Try changing your filters or searching for something else.
                  </p>

                  <button onClick={clearFilters}>
                    Clear all filters
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default Jobs;
