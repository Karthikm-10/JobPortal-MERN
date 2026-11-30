import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "./PostJob.css";


function PostJob() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        company: "Tech Solutions",
        department: "",
        location: "",
        type: "Full-time",
        salary: "",
        description: "",
        responsibilities: "",
        requirements: "",
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState("");

    function handleChange(e) {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    }

    function validateForm() {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = "Job title is required";
        }

        if (!formData.company.trim()) {
            newErrors.company = "Company name is required";
        }

        if (!formData.department) {
            newErrors.department = "Please select a department";
        }

        if (!formData.location.trim()) {
            newErrors.location = "Location is required";
        }

        if (!formData.salary.trim()) {
            newErrors.salary = "Salary information is required";
        }

        if (!formData.description.trim()) {
            newErrors.description = "Job description is required";
        }

        if (!formData.responsibilities.trim()) {
            newErrors.responsibilities = "Responsibilities are required";
        }

        if (!formData.requirements.trim()) {
            newErrors.requirements = "Requirements are required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            setIsSubmitting(true);
            setSubmitMessage("");

            const newJob = {
                title: formData.title.trim(),
                company: formData.company.trim(),
                department: formData.department,
                location: formData.location.trim(),
                type: formData.type,
                salary: formData.salary.trim(),
                description: formData.description.trim(),

                responsibilities: formData.responsibilities
                    .split("\n")
                    .filter((item) => item.trim() !== ""),

                requirements: formData.requirements
                    .split("\n")
                    .filter((item) => item.trim() !== ""),
            };

            // Send job to backend; JWT is automatically attached by api.js
            const response = await api.post("/jobs", newJob);

            setSubmitMessage("Job published successfully!");

            console.log("Job created:", response);

            setTimeout(() => {
                navigate("/recruiter-dashboard");
            }, 1000);
        } catch (error) {
            console.error("Job posting error:", error);

            setSubmitMessage(
                error.message || "Failed to publish job. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="post-job-page">
            <div className="post-job-container">
                <Link to="/recruiter-dashboard" className="back-link">
                    ← Back to Dashboard
                </Link>

                <div className="post-job-header">
                    <div>
                        <span className="post-job-eyebrow">RECRUITER PORTAL</span>
                        <h1>Post a new job</h1>
                        <p>
                            Find the right talent by creating a detailed job listing.
                        </p>
                    </div>

                    <div className="post-job-header-icon">✦</div>
                </div>

                <form className="post-job-form" onSubmit={handleSubmit}>
                    {/* Basic Information */}

                    <section className="post-job-section">
                        <div className="section-heading">
                            <div className="section-number">01</div>
                            <div>
                                <h2>Basic Information</h2>
                                <p>Tell candidates about the role and your company.</p>
                            </div>
                        </div>

                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label htmlFor="title">Job Title *</label>

                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    placeholder="e.g. Senior React Developer"
                                    value={formData.title}
                                    onChange={handleChange}
                                />

                                {errors.title && (
                                    <span className="form-error">{errors.title}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="company">Company Name *</label>

                                <input
                                    id="company"
                                    name="company"
                                    type="text"
                                    value={formData.company}
                                    onChange={handleChange}
                                />

                                {errors.company && (
                                    <span className="form-error">{errors.company}</span>
                                )}
                            </div>
                            <div className="form-group">
                                <label htmlFor="department">Department *</label>

                                <select
                                    id="department"
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Department</option>
                                    <option value="Engineering">Engineering</option>
                                    <option value="IT">Information Technology</option>
                                    <option value="Product">Product</option>
                                    <option value="Design">Design</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Sales">Sales</option>
                                    <option value="Human Resources">Human Resources</option>
                                    <option value="Finance">Finance</option>
                                    <option value="Operations">Operations</option>
                                    <option value="Customer Support">Customer Support</option>
                                    <option value="Other">Other</option>
                                </select>

                                {errors.department && (
                                    <span className="form-error">{errors.department}</span>
                                )}
                            </div>
                            <div className="form-group">
                                <label htmlFor="location">Location *</label>

                                <input
                                    id="location"
                                    name="location"
                                    type="text"
                                    placeholder="e.g. Hyderabad, India"
                                    value={formData.location}
                                    onChange={handleChange}
                                />

                                {errors.location && (
                                    <span className="form-error">{errors.location}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="type">Employment Type *</label>

                                <select
                                    id="type"
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                >
                                    <option>Full-time</option>
                                    <option>Part-time</option>
                                    <option>Internship</option>
                                    <option>Contract</option>
                                    <option>Remote</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="salary">Salary Range *</label>

                                <input
                                    id="salary"
                                    name="salary"
                                    type="text"
                                    placeholder="e.g. ₹4 LPA - ₹8 LPA"
                                    value={formData.salary}
                                    onChange={handleChange}
                                />

                                {errors.salary && (
                                    <span className="form-error">{errors.salary}</span>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Job Description */}

                    <section className="post-job-section">
                        <div className="section-heading">
                            <div className="section-number">02</div>
                            <div>
                                <h2>Job Description</h2>
                                <p>Describe the opportunity to potential candidates.</p>
                            </div>
                        </div>

                        <div className="form-group full-width">
                            <label htmlFor="description">Job Description *</label>

                            <textarea
                                id="description"
                                name="description"
                                rows="5"
                                placeholder="Explain what this role is about..."
                                value={formData.description}
                                onChange={handleChange}
                            />

                            {errors.description && (
                                <span className="form-error">{errors.description}</span>
                            )}
                        </div>
                    </section>

                    {/* Responsibilities */}

                    <section className="post-job-section">
                        <div className="section-heading">
                            <div className="section-number">03</div>
                            <div>
                                <h2>Responsibilities</h2>
                                <p>What will the selected candidate be doing?</p>
                            </div>
                        </div>

                        <div className="form-group full-width">
                            <label htmlFor="responsibilities">
                                Key Responsibilities *
                            </label>

                            <textarea
                                id="responsibilities"
                                name="responsibilities"
                                rows="5"
                                placeholder="Enter responsibilities, one per line..."
                                value={formData.responsibilities}
                                onChange={handleChange}
                            />

                            {errors.responsibilities && (
                                <span className="form-error">
                                    {errors.responsibilities}
                                </span>
                            )}
                        </div>
                    </section>

                    {/* Requirements */}

                    <section className="post-job-section">
                        <div className="section-heading">
                            <div className="section-number">04</div>
                            <div>
                                <h2>Requirements</h2>
                                <p>What skills and qualifications are you looking for?</p>
                            </div>
                        </div>

                        <div className="form-group full-width">
                            <label htmlFor="requirements">
                                Skills & Qualifications *
                            </label>

                            <textarea
                                id="requirements"
                                name="requirements"
                                rows="5"
                                placeholder="Enter requirements, one per line..."
                                value={formData.requirements}
                                onChange={handleChange}
                            />

                            {errors.requirements && (
                                <span className="form-error">{errors.requirements}</span>
                            )}
                        </div>
                    </section>

                    {submitMessage && (
                        <div
                            className={`post-job-message ${submitMessage.includes("successfully") ? "success" : "error"
                                }`}
                        >
                            {submitMessage}
                        </div>
                    )}

                    {/* Actions */}

                    <div className="post-job-actions">
                        <Link
                            to="/recruiter-dashboard"
                            className="cancel-job-button"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="publish-job-button"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Publishing..." : "Publish Job"}
                            {!isSubmitting && <span> →</span>}
                        </button>
                    </div>
                </form>

                <div className="post-job-footer-note">
                    <span>🔒</span>
                    Your job listing will be securely saved and managed through your recruiter account.
                </div>
            </div>
        </div>
    );
}

export default PostJob;