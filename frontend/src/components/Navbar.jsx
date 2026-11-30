import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const dashboardPath =
    user?.role === "recruiter"
      ? "/recruiter-dashboard"
      : "/candidate-dashboard";

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon">J</span>
          <span className="logo-text">
            Job<span>Portal</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className={`navbar-links ${menuOpen ? "active" : ""}`}>
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) => (isActive ? "active-link" : "")}
          >
            Home
          </NavLink>

          {(!isAuthenticated || user?.role === "candidate") && (
            <NavLink
              to="/jobs"
              onClick={closeMenu}
              className={({ isActive }) => (isActive ? "active-link" : "")}
            >
              Find Jobs
            </NavLink>
          )}

          {isAuthenticated && (
            <>
              <NavLink
                to={dashboardPath}
                onClick={closeMenu}
                className={({ isActive }) => (isActive ? "active-link" : "")}
              >
                Dashboard
              </NavLink>

              {user?.role === "candidate" && (
                <NavLink
                  to="/candidate-profile"
                  onClick={closeMenu}
                  className={({ isActive }) => (isActive ? "active-link" : "")}
                >
                  My Profile
                </NavLink>
              )}

              {user?.role === "recruiter" && (
                <NavLink
                  to="/post-job"
                  onClick={closeMenu}
                  className={({ isActive }) => (isActive ? "active-link" : "")}
                >
                  Post Job
                </NavLink>
              )}
            </>
          )}

          {/* Mobile authentication links */}
          <div className="mobile-auth-links">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="mobile-login" onClick={closeMenu}>
                  Login
                </Link>

                <Link
                  to="/register"
                  className="mobile-register"
                  onClick={closeMenu}
                >
                  Get Started
                </Link>
              </>
            ) : (
              <button
                className="mobile-login"
                onClick={handleLogout}
              >
                Logout
              </button>
            )}
          </div>
        </nav>

        {/* Desktop authentication buttons */}
        <div className="navbar-auth">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>

              <Link to="/register" className="nav-register">
                Get Started
              </Link>
            </>
          ) : (
            <>
              <span className="nav-login">
                Hi, {user?.name?.split(" ")[0]}
              </span>

              <button
                className="nav-register"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}

export default Navbar;