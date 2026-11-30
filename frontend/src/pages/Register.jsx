
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "./Login.css";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Candidate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Convert frontend role to backend role
    const backendRole = role.toLowerCase();

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: backendRole,
      });

      setSuccess(
        response.message || "Account created successfully! Redirecting to login..."
      );

      // Redirect to Login after successful registration
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left visual panel */}
        <div className="auth-visual">
          <div className="auth-visual-content">
            <div className="auth-brand-mark">J</div>

            <span className="auth-eyebrow">TAKE THE NEXT STEP</span>

            <h1>Your next opportunity is waiting.</h1>

            <p>
              Create your account and start connecting with opportunities
              that can shape your professional future.
            </p>

            <div className="auth-visual-stat">
              <div className="auth-stat-icon">✦</div>
              <div>
                <strong>One account. New possibilities.</strong>
                <span>Start building your career journey today</span>
              </div>
            </div>
          </div>

          <div className="auth-visual-decoration decoration-one"></div>
          <div className="auth-visual-decoration decoration-two"></div>
        </div>

        {/* Registration form */}
        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <Link to="/" className="auth-mobile-logo">
              <span>J</span> JobPortal
            </Link>

            <div className="auth-heading">
              <span className="auth-form-eyebrow">GET STARTED</span>
              <h2>Create your account</h2>
              <p>Join JobPortal and discover new opportunities.</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-role-selector">
                <button
                  type="button"
                  className={role === "Candidate" ? "active" : ""}
                  onClick={() => setRole("Candidate")}
                >
                  Candidate
                </button>

                <button
                  type="button"
                  className={role === "Recruiter" ? "active" : ""}
                  onClick={() => setRole("Recruiter")}
                >
                  Recruiter
                </button>
              </div>

              <div className="auth-field">
                <label htmlFor="register-name">
                  {role === "Candidate" ? "Full name" : "Recruiter name"}
                </label>

                <input
                  id="register-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-email">Email address</label>

                <input
                  id="register-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">Password</label>

                <div className="auth-password-input">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <span className="auth-field-hint">
                  Use at least 8 characters.
                </span>
              </div>

              <div className="auth-field">
                <label htmlFor="register-confirm-password">
                  Confirm password
                </label>

                <div className="auth-password-input">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && <div className="auth-error">{error}</div>}

              {success && (
                <div className="auth-success">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create Account"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

            <p className="auth-switch">
              Already have an account?{" "}
              <Link to="/login">Sign in</Link>
            </p>

            <p className="auth-terms">
              By creating an account, you agree to our Terms of Service
              and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
