
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import "./ResetPassword.css";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/forgot-password", {
                email: email.trim().toLowerCase(),
            });

            setMessage(
                response.message ||
                "If an account exists with this email, a password reset link will be sent."
            );
        } catch (err) {
            setError(err.message || "Unable to process your request. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-password-page">
            <div className="reset-password-card">
                <div className="reset-password-icon">🔐</div>

                <h1>Forgot Your Password?</h1>
                <p className="reset-password-subtitle">
                    Enter your registered email address and we'll send you a password
                    reset link.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="reset-password-field">
                        <label htmlFor="email">Email Address</label>
                        <div className="reset-password-input-wrapper">
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                    </div>

                    {error && <div className="reset-password-error">{error}</div>}
                    {message && (
                        <div className="reset-password-success">{message}</div>
                    )}

                    <button
                        type="submit"
                        className="reset-password-submit"
                        disabled={loading}
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                <div className="reset-password-footer">
                    <Link to="/login">← Back to Login</Link>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
