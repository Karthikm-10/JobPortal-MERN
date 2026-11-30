import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./CandidateProfile.css";

const CandidateProfile = () => {
    const { user } = useAuth();

    const [profile, setProfile] = useState({
        phone: "",
        location: "",
        skills: "",
        education: "",
        experience: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [resume, setResume] = useState("");
    const [uploadingResume, setUploadingResume] = useState(false);
    const [resumeMessage, setResumeMessage] = useState("");
    const [resumeError, setResumeError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/candidate-profile");
                const savedProfile = response.profile;
                setResume(savedProfile.resume || "");

                setProfile({
                    phone: savedProfile.phone || "",
                    location: savedProfile.location || "",
                    skills: savedProfile.skills?.join(", ") || "",
                    education: savedProfile.education || "",
                    experience: savedProfile.experience || "",
                });
            } catch (err) {
                setError(err.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prevProfile) => ({
            ...prevProfile,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.put("/candidate-profile", profile);

            setProfile({
                ...profile,
                skills: response.profile.skills.join(", "),
            });

            setMessage("Profile updated successfully!");
        } catch (err) {
            setError(err.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };
    const handleResumeUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setResumeMessage("");
        setResumeError("");

        // Validate PDF
        if (file.type !== "application/pdf") {
            setResumeError("Please select a PDF file.");
            e.target.value = "";
            return;
        }

        // Validate file size (5 MB)
        if (file.size > 5 * 1024 * 1024) {
            setResumeError("Resume must be smaller than 5 MB.");
            e.target.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("resume", file);

        setUploadingResume(true);

        try {
            const response = await api.postForm(
                "/candidate-profile/resume",
                formData
            );

            setResume(response.resume);
            setResumeMessage(response.message || "Resume uploaded successfully!");
        } catch (err) {
            setResumeError(err.message || "Resume upload failed.");
        } finally {
            setUploadingResume(false);
            e.target.value = "";
        }
    };
    const handleViewResume = async () => {
        try {
            const blob = await api.getFile("/candidate-profile/resume");
            const fileUrl = URL.createObjectURL(blob);
            window.open(fileUrl, "_blank");
        } catch (err) {
            setResumeError(err.message || "Unable to view resume.");
        }
    };

    const handleDownloadResume = async () => {
        try {
            const blob = await api.getFile(
                "/candidate-profile/resume?mode=download"
            );

            const fileUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = fileUrl;
            link.download = "My-Resume.pdf";
            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
        } catch (err) {
            setResumeError(err.message || "Unable to download resume.");
        }
    };

    if (loading) {
        return (
            <div className="candidate-profile-loading">
                Loading your profile...
            </div>
        );
    }

    return (
        <div className="candidate-profile-page">
            <div className="candidate-profile-container">
                <div className="candidate-profile-heading">
                    <div>
                        <h1>My Profile</h1>
                        <p>Manage your professional profile and career information.</p>
                    </div>
                </div>

                <div className="candidate-profile-card">
                    <div className="candidate-profile-user">
                        <div className="candidate-profile-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                            <h2>{user?.name || "Candidate"}</h2>
                            <p>{user?.email || ""}</p>
                            <span className="candidate-profile-badge">
                                Candidate
                            </span>
                        </div>
                    </div>
                    {/* Resume Section */}
                    <div className="candidate-resume-section">
                        <div className="candidate-resume-heading">
                            <div>
                                <h3>My Resume</h3>
                                <p>Upload your latest resume in PDF format.</p>
                            </div>
                        </div>

                        {resume ? (
                            <div className="candidate-resume-file">
                                <div className="candidate-resume-file-icon">
                                    📄
                                </div>

                                <div className="candidate-resume-file-info">
                                    <strong>Resume uploaded</strong>
                                    <span>{resume}</span>
                                </div>

                                <div className="candidate-resume-actions">
                                    <button type="button" onClick={handleViewResume}>
                                        View Resume
                                    </button>

                                    <button type="button" onClick={handleDownloadResume}>
                                        Download Resume
                                    </button>
                                </div>

                                <span className="candidate-resume-status">
                                    Uploaded
                                </span>
                            </div>
                        ) : (
                            <div className="candidate-resume-empty">
                                No resume uploaded yet.
                            </div>
                        )}

                        <div className="candidate-resume-upload">
                            <label htmlFor="resumeUpload">
                                {resume ? "Replace Resume" : "Upload Resume"}
                            </label>

                            <input
                                id="resumeUpload"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleResumeUpload}
                                disabled={uploadingResume}
                            />

                            {uploadingResume && (
                                <p className="resume-uploading-message">
                                    Uploading resume...
                                </p>
                            )}

                            {resumeMessage && (
                                <p className="resume-success-message">
                                    {resumeMessage}
                                </p>
                            )}

                            {resumeError && (
                                <p className="resume-error-message">
                                    {resumeError}
                                </p>
                            )}

                            <small>PDF format only. Maximum file size: 5 MB.</small>
                        </div>
                    </div>

                    {message && (
                        <div className="profile-success-message">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="profile-error-message">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="profile-form-grid">
                            <div className="profile-form-group">
                                <label htmlFor="phone">Phone Number</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={profile.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                />
                            </div>

                            <div className="profile-form-group">
                                <label htmlFor="location">Location</label>
                                <input
                                    id="location"
                                    name="location"
                                    type="text"
                                    value={profile.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Hyderabad, India"
                                />
                            </div>

                            <div className="profile-form-group profile-full-width">
                                <label htmlFor="skills">Skills</label>
                                <input
                                    id="skills"
                                    name="skills"
                                    type="text"
                                    value={profile.skills}
                                    onChange={handleChange}
                                    placeholder="React, Node.js, MongoDB, Express"
                                />
                                <small>Separate your skills with commas.</small>
                            </div>

                            <div className="profile-form-group profile-full-width">
                                <label htmlFor="education">Education</label>
                                <textarea
                                    id="education"
                                    name="education"
                                    value={profile.education}
                                    onChange={handleChange}
                                    placeholder="Enter your education details"
                                    rows={3}
                                />
                            </div>

                            <div className="profile-form-group profile-full-width">
                                <label htmlFor="experience">Experience</label>
                                <textarea
                                    id="experience"
                                    name="experience"
                                    value={profile.experience}
                                    onChange={handleChange}
                                    placeholder="Describe your experience or mention that you are a fresher"
                                    rows={4}
                                />
                            </div>
                        </div>

                        <div className="profile-form-actions">
                            <button
                                type="submit"
                                className="profile-save-button"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Profile"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CandidateProfile;