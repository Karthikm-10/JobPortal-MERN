import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState("Candidate");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      // Call the backend login API
      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      // Check whether selected role matches the account role
      const selectedRole = role.toLowerCase();
      const actualRole = response.user.role;

      if (selectedRole !== actualRole) {
        setError(
          `This account is registered as a ${actualRole}. Please select ${actualRole === "candidate" ? "Candidate" : "Recruiter"}.`
        );
        return;
      }

      // Save JWT token
      login(response.token, response.user);

      // Redirect based on role
      if (actualRole === "candidate") {
        navigate("/candidate-dashboard");
      } else if (actualRole === "recruiter") {
        navigate("/recruiter-dashboard");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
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

            <span className="auth-eyebrow">YOUR CAREER STARTS HERE</span>

            <h1>Find opportunities. Build your future.</h1>

            <p>
              Connect with opportunities that match your skills,
              ambitions, and career goals.
            </p>

            <div className="auth-visual-stat">
              <div className="auth-stat-icon">↗</div>
              <div>
                <strong>Discover your next opportunity</strong>
                <span>Explore roles from growing companies</span>
              </div>
            </div>
          </div>

          <div className="auth-visual-decoration decoration-one"></div>
          <div className="auth-visual-decoration decoration-two"></div>
        </div>

        {/* Login form */}
        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <Link to="/" className="auth-mobile-logo">
              <span>J</span> JobPortal
            </Link>

            <div className="auth-heading">
              <span className="auth-form-eyebrow">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>Enter your details to continue your journey.</p>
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
                <label htmlFor="login-email">Email address</label>

                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="login-password">Password</label>

                <div className="auth-password-input">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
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
              </div>

              {error && <div className="auth-error">{error}</div>}

              <div className="auth-form-options">
                <label className="auth-remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="auth-forgot"
                  onClick={() => alert("Password reset will be added later.")}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

            <p className="auth-switch">
              Don't have an account?{" "}
              <Link to="/register">Create account</Link>
            </p>

            <p className="auth-terms">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;